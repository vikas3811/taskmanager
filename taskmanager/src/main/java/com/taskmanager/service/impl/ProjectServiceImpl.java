package com.taskmanager.service.impl;

import com.taskmanager.dto.request.ProjectRequest;
import com.taskmanager.dto.response.ResponseDTOs;
import com.taskmanager.entity.Project;
import com.taskmanager.entity.Task;
import com.taskmanager.entity.User;
import com.taskmanager.enums.TaskStatus;
import com.taskmanager.exception.ResourceNotFoundException;
import com.taskmanager.exception.UnauthorizedException;
import com.taskmanager.repository.ProjectRepository;
import com.taskmanager.repository.TaskRepository;
import com.taskmanager.repository.UserRepository;
import com.taskmanager.security.UserDetailsImpl;
import com.taskmanager.service.ProjectService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProjectServiceImpl implements ProjectService {

    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;
    private final TaskRepository taskRepository;

    @Override
    @Transactional
    public ResponseDTOs.ProjectResponse createProject(ProjectRequest request, UserDetailsImpl currentUser) {
        User owner = userRepository.findById(currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Project project = Project.builder()
                .name(request.getName())
                .description(request.getDescription())
                .owner(owner)
                .members(new ArrayList<>())
                .tasks(new ArrayList<>())
                .build();

        if (request.getMemberIds() != null && !request.getMemberIds().isEmpty()) {
            List<User> members = userRepository.findAllById(request.getMemberIds());
            project.setMembers(members);
        }

        project = projectRepository.save(project);
        return mapToProjectResponse(project);
    }

    @Override
    public ResponseDTOs.ProjectResponse getProjectById(Long id, UserDetailsImpl currentUser) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found with id: " + id));

        if (!hasProjectAccess(project, currentUser.getId())) {
            throw new UnauthorizedException("You don't have access to this project");
        }

        return mapToProjectResponse(project);
    }

    @Override
    public List<ResponseDTOs.ProjectResponse> getAllProjects(UserDetailsImpl currentUser) {
        // Pass userId directly - fixes member project visibility
        return projectRepository.findAllAccessibleProjects(currentUser.getId())
                .stream()
                .map(this::mapToProjectResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public ResponseDTOs.ProjectResponse updateProject(Long id, ProjectRequest request, UserDetailsImpl currentUser) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found with id: " + id));

        if (!project.getOwner().getId().equals(currentUser.getId())) {
            throw new UnauthorizedException("Only the project owner can update this project");
        }

        project.setName(request.getName());
        project.setDescription(request.getDescription());

        if (request.getMemberIds() != null) {
            List<User> members = userRepository.findAllById(request.getMemberIds());
            project.setMembers(members);
        }

        project = projectRepository.save(project);
        return mapToProjectResponse(project);
    }

    @Override
    @Transactional
    public void deleteProject(Long id, UserDetailsImpl currentUser) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found with id: " + id));

        if (!project.getOwner().getId().equals(currentUser.getId())) {
            throw new UnauthorizedException("Only the project owner can delete this project");
        }

        projectRepository.delete(project);
    }

    @Override
    @Transactional
    public ResponseDTOs.ProjectResponse addMember(Long projectId, Long userId, UserDetailsImpl currentUser) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found"));

        if (!project.getOwner().getId().equals(currentUser.getId())) {
            throw new UnauthorizedException("Only the project owner can add members");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        boolean alreadyMember = project.getMembers().stream()
                .anyMatch(m -> m.getId().equals(userId));
        if (!alreadyMember) {
            project.getMembers().add(user);
            projectRepository.save(project);
        }

        return mapToProjectResponse(project);
    }

    @Override
    @Transactional
    public ResponseDTOs.ProjectResponse removeMember(Long projectId, Long userId, UserDetailsImpl currentUser) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found"));

        if (!project.getOwner().getId().equals(currentUser.getId())) {
            throw new UnauthorizedException("Only the project owner can remove members");
        }

        project.getMembers().removeIf(m -> m.getId().equals(userId));
        project = projectRepository.save(project);
        return mapToProjectResponse(project);
    }

    private boolean hasProjectAccess(Project project, Long userId) {
        return project.getOwner().getId().equals(userId) ||
                project.getMembers().stream().anyMatch(m -> m.getId().equals(userId));
    }

    public ResponseDTOs.ProjectResponse mapToProjectResponse(Project project) {
        List<Task> tasks = project.getTasks() != null ? project.getTasks() : new ArrayList<>();
        long completedTasks = taskRepository.countByProjectIdAndStatus(project.getId(), TaskStatus.DONE);
        long overdueTasks = tasks.stream()
                .filter(t -> t.getDueDate() != null
                        && t.getDueDate().isBefore(LocalDate.now())
                        && t.getStatus() != TaskStatus.DONE)
                .count();

        List<ResponseDTOs.UserSummary> memberSummaries = project.getMembers() != null
                ? project.getMembers().stream().map(this::mapToUserSummary).collect(Collectors.toList())
                : new ArrayList<>();

        return ResponseDTOs.ProjectResponse.builder()
                .id(project.getId())
                .name(project.getName())
                .description(project.getDescription())
                .owner(mapToUserSummary(project.getOwner()))
                .members(memberSummaries)
                .totalTasks((long) tasks.size())
                .completedTasks(completedTasks)
                .overdueTasks(overdueTasks)
                .createdAt(project.getCreatedAt())
                .build();
    }

    private ResponseDTOs.UserSummary mapToUserSummary(User user) {
        return ResponseDTOs.UserSummary.builder()
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .role(user.getRole().name())
                .build();
    }
}