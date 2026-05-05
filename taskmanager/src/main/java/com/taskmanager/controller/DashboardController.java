package com.taskmanager.controller;

import com.taskmanager.dto.response.ResponseDTOs;
import com.taskmanager.security.UserDetailsImpl;
import com.taskmanager.service.impl.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping
    public ResponseEntity<ResponseDTOs.ApiResponse<ResponseDTOs.DashboardResponse>> getDashboard(
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        ResponseDTOs.DashboardResponse dashboard = dashboardService.getDashboard(currentUser);
        return ResponseEntity.ok(ResponseDTOs.ApiResponse.success(dashboard, "Dashboard fetched successfully"));
    }
}
