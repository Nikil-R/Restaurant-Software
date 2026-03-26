package com.restaurant.pos.service.impl;

import com.restaurant.pos.dto.LoginRequest;
import com.restaurant.pos.dto.MessageResponse;
import com.restaurant.pos.dto.SignupRequest;
import com.restaurant.pos.entity.User;
import com.restaurant.pos.repository.UserRepository;
import com.restaurant.pos.security.JwtUtils;
import com.restaurant.pos.security.UserDetailsImpl;
import com.restaurant.pos.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final PasswordEncoder encoder;
    private final JwtUtils jwtUtils;

    @Override
    public MessageResponse authenticateUser(LoginRequest loginRequest) {

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.getIdentifier(), loginRequest.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);

        return new MessageResponse(200, "login succesfly");
    }

    @Override
    public MessageResponse registerUser(SignupRequest signUpRequest) {
        if (userRepository.existsByEmail(signUpRequest.getEmail())) {
            throw new RuntimeException("Error: Email is already in use!");
        }

        // Create new user's account
        User user = new User();
        user.setName(signUpRequest.getName());
        user.setEmail(signUpRequest.getEmail());
        user.setMobile(signUpRequest.getMobile());
        user.setPassword(encoder.encode(signUpRequest.getPassword()));
        user.setRole(com.restaurant.pos.entity.Role.ADMIN);

        userRepository.save(user);

        return new MessageResponse(200, "register succesfuly");
    }
}
