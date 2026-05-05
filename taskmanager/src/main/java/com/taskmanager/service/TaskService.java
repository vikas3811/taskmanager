package com.taskmanager.service;

import com.taskmanager.dto.request.TaskRequest;
import com.taskmanager.dto.response.ResponseDTOs;
import com.taskmanager.enums.TaskStatus;
import com.taskmanager.security.UserDetailsImpl;

import java.util.List;

public interface TaskService {
    ResponseDTOs.TaskResponse createTask(Long projectId, TaskRequest request, UserDetailsImpl currentUser);
    ResponseDTOs.TaskResponse getTaskById(Long id, UserDetailsImpl currentUser);
    List<ResponseDTOs.TaskResponse> getTasksByProject(Long projectId, UserDetailsImpl currentUser);
    List<ResponseDTOs.TaskResponse> getMyTasks(UserDetailsImpl currentUser);
    ResponseDTOs.TaskResponse updateTask(Long id, TaskRequest request, UserDetailsImpl currentUser);
    ResponseDTOs.TaskResponse updateTaskStatus(Long id, TaskStatus status, UserDetailsImpl currentUser);
    void deleteTask(Long id, UserDetailsImpl currentUser);
    List<ResponseDTOs.TaskResponse> getOverdueTasks(UserDetailsImpl currentUser);
}