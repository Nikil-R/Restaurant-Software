package com.restaurant.pos.controller;

import com.restaurant.pos.Iservice.AppAuthService;
import com.restaurant.pos.RequestDto.ForgotPasswordRequest;
import com.restaurant.pos.RequestDto.ResetPasswordRequest;
import com.restaurant.pos.RequestDto.VerifyOtpRequest;
import com.restaurant.pos.ResponseDto.ApiResponse;
import com.restaurant.pos.ResponseDto.OtpSendResponseData;
import com.restaurant.pos.ResponseDto.OtpVerifyResponseData;
import com.restaurant.pos.ResponseDto.ResetPasswordResponseData;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/app")
public class AppAuthController {

    @Autowired
    private AppAuthService appAuthService;

    @PostMapping("/forgot-password")
    public ResponseEntity<ApiResponse<OtpSendResponseData>> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        ApiResponse<OtpSendResponseData> response = appAuthService.forgotPassword(request);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @PostMapping("/verify-otp-only")
    public ResponseEntity<ApiResponse<OtpVerifyResponseData>> verifyOtp(@Valid @RequestBody VerifyOtpRequest request) {
        ApiResponse<OtpVerifyResponseData> response = appAuthService.verifyOtp(request);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @PostMapping("/reset-password-with-token")
    public ResponseEntity<ApiResponse<ResetPasswordResponseData>> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        ApiResponse<ResetPasswordResponseData> response = appAuthService.resetPassword(request);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }
}
