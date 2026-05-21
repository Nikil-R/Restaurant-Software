package com.restaurant.pos.Iservice;

import com.restaurant.pos.RequestDto.JwtResponse;
import com.restaurant.pos.RequestDto.LoginRequest;
import com.restaurant.pos.RequestDto.MessageResponse;
import com.restaurant.pos.RequestDto.SignupRequestDto;

import jakarta.servlet.http.HttpServletRequest;

public interface AuthService {
    JwtResponse authenticateUser(LoginRequest loginRequest);
    JwtResponse authenticateSuperAdmin(LoginRequest loginRequest);
    MessageResponse registerUser(SignupRequestDto signUpRequest);
    MessageResponse registerSuperAdmin(SignupRequestDto signUpRequest);
    MessageResponse logoutUser(HttpServletRequest request);
    MessageResponse changePassword(com.restaurant.pos.RequestDto.ChangePasswordRequestDto request);
}
