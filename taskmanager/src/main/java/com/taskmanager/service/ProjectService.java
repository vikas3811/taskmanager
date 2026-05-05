package com.taskmanager.service;

import com.taskmanager.dto.request.ProjectRequest;
import com.taskmanager.dto.response.ResponseDTOs;
import com.taskmanager.security.UserDetailsImpl;

import java.util.List;

public interface ProjectService {
    ResponseDTOs.ProjectResponse createProject(ProjectRequest request, UserDetailsImpl currentUser);
    ResponseDTOs.ProjectResponse getProjectById(Long id, UserDetailsImpl currentUser);
    List<ResponseDTOs.ProjectResponse> getAllProjects(UserDetailsImpl currentUser);
    ResponseDTOs.ProjectResponse updateProject(Long id, ProjectRequest request, UserDetailsImpl currentUser);
    void deleteProject(Long id, UserDetailsImpl currentUser);
    ResponseDTOs.ProjectResponse addMember(Long projectId, Long userId, UserDetailsImpl currentUser);
    ResponseDTOs.ProjectResponse removeMember(Long projectId, Long userId, UserDetailsImpl currentUser);
}