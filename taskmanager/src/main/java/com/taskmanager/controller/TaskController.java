package com.taskmanager.controller;

import com.taskmanager.dto.request.TaskRequest;
import com.taskmanager.dto.response.ResponseDTOs;
import com.taskmanager.enums.TaskStatus;
import com.taskmanager.security.UserDetailsImpl;
import com.taskmanager.service.TaskService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class TaskController {

    private final TaskService taskService;

    @PostMapping("/projects/{projectId}/tasks")
    public ResponseEntity<ResponseDTOs.ApiResponse<ResponseDTOs.TaskResponse>> createTask(
            @PathVariable Long projectId,
            @Valid @RequestBody TaskRequest request,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        ResponseDTOs.TaskResponse task = taskService.createTask(projectId, request, currentUser);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ResponseDTOs.ApiResponse.success(task, "Task created successfully"));
    }

    @GetMapping("/projects/{projectId}/tasks")
    public ResponseEntity<ResponseDTOs.ApiResponse<List<ResponseDTOs.TaskResponse>>> getTasksByProject(
            @PathVariable Long projectId,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        List<ResponseDTOs.TaskResponse> tasks = taskService.getTasksByProject(projectId, currentUser);
        return ResponseEntity.ok(ResponseDTOs.ApiResponse.success(tasks, "Tasks fetched successfully"));
    }

    @GetMapping("/tasks/{id}")
    public ResponseEntity<ResponseDTOs.ApiResponse<ResponseDTOs.TaskResponse>> getTaskById(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        ResponseDTOs.TaskResponse task = taskService.getTaskById(id, currentUser);
        return ResponseEntity.ok(ResponseDTOs.ApiResponse.success(task, "Task fetched successfully"));
    }

    @GetMapping("/tasks/my")
    public ResponseEntity<ResponseDTOs.ApiResponse<List<ResponseDTOs.TaskResponse>>> getMyTasks(
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        List<ResponseDTOs.TaskResponse> tasks = taskService.getMyTasks(currentUser);
        return ResponseEntity.ok(ResponseDTOs.ApiResponse.success(tasks, "My tasks fetched successfully"));
    }

    @GetMapping("/tasks/overdue")
    public ResponseEntity<ResponseDTOs.ApiResponse<List<ResponseDTOs.TaskResponse>>> getOverdueTasks(
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        List<ResponseDTOs.TaskResponse> tasks = taskService.getOverdueTasks(currentUser);
        return ResponseEntity.ok(ResponseDTOs.ApiResponse.success(tasks, "Overdue tasks fetched successfully"));
    }

    @PutMapping("/tasks/{id}")
    public ResponseEntity<ResponseDTOs.ApiResponse<ResponseDTOs.TaskResponse>> updateTask(
            @PathVariable Long id,
            @Valid @RequestBody TaskRequest request,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        ResponseDTOs.TaskResponse task = taskService.updateTask(id, request, currentUser);
        return ResponseEntity.ok(ResponseDTOs.ApiResponse.success(task, "Task updated successfully"));
    }

    @PatchMapping("/tasks/{id}/status")
    public ResponseEntity<ResponseDTOs.ApiResponse<ResponseDTOs.TaskResponse>> updateTaskStatus(
            @PathVariable Long id,
            @RequestParam TaskStatus status,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        ResponseDTOs.TaskResponse task = taskService.updateTaskStatus(id, status, currentUser);
        return ResponseEntity.ok(ResponseDTOs.ApiResponse.success(task, "Task status updated"));
    }

    @DeleteMapping("/tasks/{id}")
    public ResponseEntity<ResponseDTOs.ApiResponse<Void>> deleteTask(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        taskService.deleteTask(id, currentUser);
        return ResponseEntity.ok(ResponseDTOs.ApiResponse.success(null, "Task deleted successfully"));
    }
}
