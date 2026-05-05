package com.taskmanager.service;

import com.taskmanager.dto.request.AuthRequest;
import com.taskmanager.dto.response.ResponseDTOs;

public interface AuthService {
    ResponseDTOs.AuthResponse signup(AuthRequest.SignupRequest request);
    ResponseDTOs.AuthResponse login(AuthRequest.LoginRequest request);
}