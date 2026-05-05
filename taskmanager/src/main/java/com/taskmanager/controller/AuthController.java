package com.taskmanager.controller;

import com.taskmanager.dto.request.AuthRequest;
import com.taskmanager.dto.response.ResponseDTOs;
import com.taskmanager.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/signup")
    public ResponseEntity<ResponseDTOs.ApiResponse<ResponseDTOs.AuthResponse>> signup(
            @Valid @RequestBody AuthRequest.SignupRequest request) {
        ResponseDTOs.AuthResponse response = authService.signup(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ResponseDTOs.ApiResponse.success(response, "User registered successfully"));
    }

    @PostMapping("/login")
    public ResponseEntity<ResponseDTOs.ApiResponse<ResponseDTOs.AuthResponse>> login(
            @Valid @RequestBody AuthRequest.LoginRequest request) {
        ResponseDTOs.AuthResponse response = authService.login(request);
        return ResponseEntity.ok(ResponseDTOs.ApiResponse.success(response, "Login successful"));
    }
}
