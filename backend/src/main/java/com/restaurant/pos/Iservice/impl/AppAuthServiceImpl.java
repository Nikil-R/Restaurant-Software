package com.restaurant.pos.Iservice.impl;

import com.restaurant.pos.Iservice.AppAuthService;
import com.restaurant.pos.Iservice.EmailService;
import com.restaurant.pos.RequestDto.ForgotPasswordRequest;
import com.restaurant.pos.RequestDto.ResetPasswordRequest;
import com.restaurant.pos.RequestDto.VerifyOtpRequest;
import com.restaurant.pos.ResponseDto.*;
import com.restaurant.pos.entity.ForgotPasswordToken;
import com.restaurant.pos.entity.SignUpUser;
import com.restaurant.pos.repository.ForgotPasswordTokenRepository;
import com.restaurant.pos.repository.SignUpUserRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.Random;
import java.util.UUID;

@Service
@Slf4j
public class AppAuthServiceImpl implements AppAuthService {

    @Autowired
    private SignUpUserRepository userRepository;

    @Autowired
    private ForgotPasswordTokenRepository tokenRepository;

    @Autowired
    private EmailService emailService;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public ApiResponse<OtpSendResponseData> forgotPassword(ForgotPasswordRequest request) {
        String email = request.getEmail();
        Optional<SignUpUser> user = userRepository.findByEmail(email);

        if (user.isEmpty()) {
            return ApiResponse.<OtpSendResponseData>builder()
                    .success(false)
                    .message("Email not found.")
                    .statusCode(404)
                    .build();
        }

        String otp = generateOtp();
        tokenRepository.deleteByEmail(email); // Remove old tokens

        ForgotPasswordToken token = new ForgotPasswordToken(email, otp, LocalDateTime.now().plusMinutes(10));
        tokenRepository.save(token);

        try {
            emailService.sendOtpEmail(email, otp);
        } catch (Exception e) {
            log.error("Failed to send email to {}", email, e);
            return ApiResponse.<OtpSendResponseData>builder()
                    .success(false)
                    .message("Failed to send OTP email.")
                    .statusCode(500)
                    .build();
        }

        return ApiResponse.<OtpSendResponseData>builder()
                .success(true)
                .data(new OtpSendResponseData(10, maskEmail(email)))
                .message("OTP has been sent to your email address.")
                .statusCode(200)
                .build();
    }

    @Override
    @Transactional
    public ApiResponse<OtpVerifyResponseData> verifyOtp(VerifyOtpRequest request) {
        Optional<ForgotPasswordToken> tokenOpt = tokenRepository.findByEmail(request.getEmail());

        if (tokenOpt.isEmpty() || !tokenOpt.get().getOtp().equals(request.getOtp())) {
            return ApiResponse.<OtpVerifyResponseData>builder()
                    .success(false)
                    .message("Invalid OTP.")
                    .statusCode(400)
                    .build();
        }

        ForgotPasswordToken token = tokenOpt.get();
        if (token.getOtpExpiry().isBefore(LocalDateTime.now())) {
            return ApiResponse.<OtpVerifyResponseData>builder()
                    .success(false)
                    .message("OTP has expired.")
                    .statusCode(400)
                    .build();
        }

        String resetToken = UUID.randomUUID().toString() + "-" + System.currentTimeMillis();
        token.setResetToken(resetToken);
        token.setTokenExpiry(LocalDateTime.now().plusMinutes(15));
        token.setIsOtpVerified(true);
        tokenRepository.save(token);

        return ApiResponse.<OtpVerifyResponseData>builder()
                .success(true)
                .data(OtpVerifyResponseData.builder()
                        .resetToken(resetToken)
                        .tokenExpiryMinutes(15)
                        .email(maskEmail(request.getEmail()))
                        .build())
                .message("OTP verified successfully.")
                .statusCode(200)
                .build();
    }

    @Override
    @Transactional
    public ApiResponse<ResetPasswordResponseData> resetPassword(ResetPasswordRequest request) {
        Optional<ForgotPasswordToken> tokenOpt = tokenRepository.findByResetToken(request.getResetToken());

        if (tokenOpt.isEmpty() || !tokenOpt.get().getIsOtpVerified()) {
            return ApiResponse.<ResetPasswordResponseData>builder()
                    .success(false)
                    .message("Invalid or unverified reset token.")
                    .statusCode(400)
                    .build();
        }

        ForgotPasswordToken token = tokenOpt.get();
        if (token.getTokenExpiry().isBefore(LocalDateTime.now())) {
            return ApiResponse.<ResetPasswordResponseData>builder()
                    .success(false)
                    .message("Reset token has expired.")
                    .statusCode(400)
                    .build();
        }

        Optional<SignUpUser> userOpt = userRepository.findByEmail(token.getEmail());
        if (userOpt.isPresent()) {
            SignUpUser user = userOpt.get();
            user.setPassword(passwordEncoder.encode(request.getNewPassword()));
            userRepository.save(user);
            tokenRepository.delete(token); // Cleanup after success

            return ApiResponse.<ResetPasswordResponseData>builder()
                    .success(true)
                    .data(new ResetPasswordResponseData(maskEmail(token.getEmail())))
                    .message("Password has been reset successfully. Please login with your new password.")
                    .statusCode(200)
                    .build();
        }

        return ApiResponse.<ResetPasswordResponseData>builder()
                .success(false)
                .message("User not found.")
                .statusCode(404)
                .build();
    }

    private String generateOtp() {
        return String.valueOf(100000 + new Random().nextInt(900000));
    }

    private String maskEmail(String email) {
        int atIndex = email.indexOf("@");
        if (atIndex < 0) return email;
        String name = email.substring(0, atIndex);
        String domain = email.substring(atIndex);
        if (name.length() <= 2) return name + "*****" + domain;
        return name.charAt(0) + "*****" + name.charAt(name.length() - 1) + domain;
    }
}
