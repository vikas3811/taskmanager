package com.taskmanager.controller;

import com.taskmanager.dto.response.ResponseDTOs;
import com.taskmanager.entity.User;
import com.taskmanager.exception.ResourceNotFoundException;
import com.taskmanager.repository.UserRepository;
import com.taskmanager.security.UserDetailsImpl;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserRepository userRepository;

    @GetMapping("/me")
    public ResponseEntity<ResponseDTOs.ApiResponse<ResponseDTOs.UserSummary>> getCurrentUser(
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        User user = userRepository.findById(currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return ResponseEntity.ok(ResponseDTOs.ApiResponse.success(mapToUserSummary(user), "User fetched"));
    }

    @GetMapping
    public ResponseEntity<ResponseDTOs.ApiResponse<List<ResponseDTOs.UserSummary>>> getAllUsers() {
        List<ResponseDTOs.UserSummary> users = userRepository.findAll()
                .stream()
                .map(this::mapToUserSummary)
                .collect(Collectors.toList());
        return ResponseEntity.ok(ResponseDTOs.ApiResponse.success(users, "Users fetched successfully"));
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
