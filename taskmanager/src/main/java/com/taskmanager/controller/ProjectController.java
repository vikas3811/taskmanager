package com.taskmanager.controller;

import com.taskmanager.dto.request.ProjectRequest;
import com.taskmanager.dto.response.ResponseDTOs;
import com.taskmanager.security.UserDetailsImpl;
import com.taskmanager.service.ProjectService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/projects")
@RequiredArgsConstructor
public class ProjectController {

    private final ProjectService projectService;

    @PostMapping
    public ResponseEntity<ResponseDTOs.ApiResponse<ResponseDTOs.ProjectResponse>> createProject(
            @Valid @RequestBody ProjectRequest request,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        ResponseDTOs.ProjectResponse project = projectService.createProject(request, currentUser);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ResponseDTOs.ApiResponse.success(project, "Project created successfully"));
    }

    @GetMapping
    public ResponseEntity<ResponseDTOs.ApiResponse<List<ResponseDTOs.ProjectResponse>>> getAllProjects(
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        List<ResponseDTOs.ProjectResponse> projects = projectService.getAllProjects(currentUser);
        return ResponseEntity.ok(ResponseDTOs.ApiResponse.success(projects, "Projects fetched successfully"));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ResponseDTOs.ApiResponse<ResponseDTOs.ProjectResponse>> getProjectById(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        ResponseDTOs.ProjectResponse project = projectService.getProjectById(id, currentUser);
        return ResponseEntity.ok(ResponseDTOs.ApiResponse.success(project, "Project fetched successfully"));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ResponseDTOs.ApiResponse<ResponseDTOs.ProjectResponse>> updateProject(
            @PathVariable Long id,
            @Valid @RequestBody ProjectRequest request,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        ResponseDTOs.ProjectResponse project = projectService.updateProject(id, request, currentUser);
        return ResponseEntity.ok(ResponseDTOs.ApiResponse.success(project, "Project updated successfully"));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ResponseDTOs.ApiResponse<Void>> deleteProject(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        projectService.deleteProject(id, currentUser);
        return ResponseEntity.ok(ResponseDTOs.ApiResponse.success(null, "Project deleted successfully"));
    }

    @PostMapping("/{projectId}/members/{userId}")
    public ResponseEntity<ResponseDTOs.ApiResponse<ResponseDTOs.ProjectResponse>> addMember(
            @PathVariable Long projectId,
            @PathVariable Long userId,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        ResponseDTOs.ProjectResponse project = projectService.addMember(projectId, userId, currentUser);
        return ResponseEntity.ok(ResponseDTOs.ApiResponse.success(project, "Member added successfully"));
    }

    @DeleteMapping("/{projectId}/members/{userId}")
    public ResponseEntity<ResponseDTOs.ApiResponse<ResponseDTOs.ProjectResponse>> removeMember(
            @PathVariable Long projectId,
            @PathVariable Long userId,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        ResponseDTOs.ProjectResponse project = projectService.removeMember(projectId, userId, currentUser);
        return ResponseEntity.ok(ResponseDTOs.ApiResponse.success(project, "Member removed successfully"));
    }
}
