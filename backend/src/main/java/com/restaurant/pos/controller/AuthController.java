package com.restaurant.pos.controller;

import com.restaurant.pos.RequestDto.LoginRequest;
import com.restaurant.pos.RequestDto.ChangePasswordRequestDto;
import com.restaurant.pos.RequestDto.MessageResponse;
//import com.restaurant.pos.RequestDto.ChangePasswordRequestDto;
import com.restaurant.pos.RequestDto.SignupRequestDto;
import com.restaurant.pos.Iservice.AuthService;
import jakarta.validation.Valid;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/auth/v1/admin")
public class AuthController {

    private final AuthService authService;

    @Autowired
	public AuthController(AuthService authService) {
		this.authService = authService;
	}

	@PostMapping("/login")
    public ResponseEntity<?> authenticateUser(@Valid @RequestBody LoginRequest loginRequest) {
        return ResponseEntity.ok(authService.authenticateUser(loginRequest));
    }

	@PostMapping("/signup")
    public ResponseEntity<?> registerUser(@Valid @RequestBody SignupRequestDto signUpRequest) {
        MessageResponse response = authService.registerUser(signUpRequest);
        return ResponseEntity.ok(response);
    }
	
	@PostMapping("/change-password")
    public ResponseEntity<?> changePassword(@Valid @RequestBody ChangePasswordRequestDto request) {
        MessageResponse response = authService.changePassword(request);
        return ResponseEntity.ok(response);
    }
}
