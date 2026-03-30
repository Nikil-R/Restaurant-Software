package com.restaurant.pos.Iservice;

import com.restaurant.pos.RequestDto.LoginRequest;

import com.restaurant.pos.RequestDto.MessageResponse;
import com.restaurant.pos.RequestDto.SignupRequestDto;

public interface AuthService {
    Object authenticateUser(LoginRequest loginRequest);
    MessageResponse registerUser(SignupRequestDto signUpRequest);
}
