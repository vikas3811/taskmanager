package com.taskmanager.service.impl;

import com.taskmanager.dto.response.ResponseDTOs;
import com.taskmanager.enums.TaskStatus;
import com.taskmanager.exception.ResourceNotFoundException;
import com.taskmanager.repository.ProjectRepository;
import com.taskmanager.repository.TaskRepository;
import com.taskmanager.repository.UserRepository;
import com.taskmanager.security.UserDetailsImpl;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final ProjectRepository projectRepository;
    private final TaskRepository taskRepository;
    private final UserRepository userRepository;
    private final TaskServiceImpl taskService;
    private final ProjectServiceImpl projectService;

    public ResponseDTOs.DashboardResponse getDashboard(UserDetailsImpl currentUser) {
        Long userId = currentUser.getId();

        var allProjects = projectRepository.findAllAccessibleProjects(userId);
        var allTasks = taskRepository.findAllTasksForUser(userId);
        var overdueTasks = taskRepository.findAllOverdueTasksForUser(userId, LocalDate.now());

        long todoCount = allTasks.stream().filter(t -> t.getStatus() == TaskStatus.TODO).count();
        long inProgressCount = allTasks.stream().filter(t -> t.getStatus() == TaskStatus.IN_PROGRESS).count();
        long doneCount = allTasks.stream().filter(t -> t.getStatus() == TaskStatus.DONE).count();

        List<ResponseDTOs.TaskResponse> recentTasks = allTasks.stream()
                .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
                .limit(5)
                .map(taskService::mapToTaskResponse)
                .collect(Collectors.toList());

        List<ResponseDTOs.ProjectResponse> recentProjects = allProjects.stream()
                .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
                .limit(5)
                .map(projectService::mapToProjectResponse)
                .collect(Collectors.toList());

        return ResponseDTOs.DashboardResponse.builder()
                .totalProjects(allProjects.size())
                .totalTasks(allTasks.size())
                .todoTasks(todoCount)
                .inProgressTasks(inProgressCount)
                .doneTasks(doneCount)
                .overdueTasks(overdueTasks.size())
                .recentTasks(recentTasks)
                .recentProjects(recentProjects)
                .build();
    }
}