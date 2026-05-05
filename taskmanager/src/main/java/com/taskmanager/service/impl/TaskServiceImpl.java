package com.taskmanager.service.impl;

import com.taskmanager.dto.request.TaskRequest;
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
import com.taskmanager.service.TaskService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TaskServiceImpl implements TaskService {

    private final TaskRepository taskRepository;
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional
    public ResponseDTOs.TaskResponse createTask(Long projectId, TaskRequest request, UserDetailsImpl currentUser) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found with id: " + projectId));

        if (!hasProjectAccess(project, currentUser.getId())) {
            throw new UnauthorizedException("You don't have access to this project");
        }

        User creator = userRepository.findById(currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Task task = Task.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .status(request.getStatus())
                .priority(request.getPriority())
                .dueDate(request.getDueDate())
                .project(project)
                .createdBy(creator)
                .build();

        if (request.getAssigneeId() != null) {
            User assignee = userRepository.findById(request.getAssigneeId())
                    .orElseThrow(() -> new ResourceNotFoundException("Assignee not found"));
            task.setAssignee(assignee);
        }

        task = taskRepository.save(task);
        return mapToTaskResponse(task);
    }

    @Override
    public ResponseDTOs.TaskResponse getTaskById(Long id, UserDetailsImpl currentUser) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found with id: " + id));

        if (!hasProjectAccess(task.getProject(), currentUser.getId())) {
            throw new UnauthorizedException("You don't have access to this task");
        }

        return mapToTaskResponse(task);
    }

    @Override
    public List<ResponseDTOs.TaskResponse> getTasksByProject(Long projectId, UserDetailsImpl currentUser) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found with id: " + projectId));

        if (!hasProjectAccess(project, currentUser.getId())) {
            throw new UnauthorizedException("You don't have access to this project");
        }

        return taskRepository.findByProjectId(projectId)
                .stream()
                .map(this::mapToTaskResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<ResponseDTOs.TaskResponse> getMyTasks(UserDetailsImpl currentUser) {
        User user = userRepository.findById(currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        return taskRepository.findByAssignee(user)
                .stream()
                .map(this::mapToTaskResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public ResponseDTOs.TaskResponse updateTask(Long id, TaskRequest request, UserDetailsImpl currentUser) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found with id: " + id));

        if (!hasProjectAccess(task.getProject(), currentUser.getId())) {
            throw new UnauthorizedException("You don't have access to this task");
        }

        task.setTitle(request.getTitle());
        task.setDescription(request.getDescription());
        task.setStatus(request.getStatus());
        task.setPriority(request.getPriority());
        task.setDueDate(request.getDueDate());

        if (request.getAssigneeId() != null) {
            User assignee = userRepository.findById(request.getAssigneeId())
                    .orElseThrow(() -> new ResourceNotFoundException("Assignee not found"));
            task.setAssignee(assignee);
        } else {
            task.setAssignee(null);
        }

        task = taskRepository.save(task);
        return mapToTaskResponse(task);
    }

    @Override
    @Transactional
    public ResponseDTOs.TaskResponse updateTaskStatus(Long id, TaskStatus status, UserDetailsImpl currentUser) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found with id: " + id));

        if (!hasProjectAccess(task.getProject(), currentUser.getId())) {
            throw new UnauthorizedException("You don't have access to this task");
        }

        task.setStatus(status);
        task = taskRepository.save(task);
        return mapToTaskResponse(task);
    }

    @Override
    @Transactional
    public void deleteTask(Long id, UserDetailsImpl currentUser) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found with id: " + id));

        boolean isOwner = task.getProject().getOwner().getId().equals(currentUser.getId());
        boolean isCreator = task.getCreatedBy().getId().equals(currentUser.getId());

        if (!isOwner && !isCreator) {
            throw new UnauthorizedException("You don't have permission to delete this task");
        }

        taskRepository.delete(task);
    }

    @Override
    public List<ResponseDTOs.TaskResponse> getOverdueTasks(UserDetailsImpl currentUser) {
        // Fixed: pass userId (Long) instead of User object
        return taskRepository.findAllOverdueTasksForUser(currentUser.getId(), LocalDate.now())
                .stream()
                .map(this::mapToTaskResponse)
                .collect(Collectors.toList());
    }

    private boolean hasProjectAccess(Project project, Long userId) {
        return project.getOwner().getId().equals(userId) ||
                project.getMembers().stream().anyMatch(m -> m.getId().equals(userId));
    }

    public ResponseDTOs.TaskResponse mapToTaskResponse(Task task) {
        boolean isOverdue = task.getDueDate() != null
                && task.getDueDate().isBefore(LocalDate.now())
                && task.getStatus() != TaskStatus.DONE;

        return ResponseDTOs.TaskResponse.builder()
                .id(task.getId())
                .title(task.getTitle())
                .description(task.getDescription())
                .status(task.getStatus())
                .priority(task.getPriority())
                .dueDate(task.getDueDate())
                .overdue(isOverdue)
                .assignee(task.getAssignee() != null ? mapToUserSummary(task.getAssignee()) : null)
                .createdBy(mapToUserSummary(task.getCreatedBy()))
                .projectId(task.getProject().getId())
                .projectName(task.getProject().getName())
                .createdAt(task.getCreatedAt())
                .updatedAt(task.getUpdatedAt())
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