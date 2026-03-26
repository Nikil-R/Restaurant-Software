package com.restaurant.pos.service;

import com.restaurant.pos.dto.LoginRequest;
import com.restaurant.pos.dto.MessageResponse;
import com.restaurant.pos.dto.SignupRequest;

public interface AuthService {
    MessageResponse authenticateUser(LoginRequest loginRequest);
    MessageResponse registerUser(SignupRequest signUpRequest);
}
