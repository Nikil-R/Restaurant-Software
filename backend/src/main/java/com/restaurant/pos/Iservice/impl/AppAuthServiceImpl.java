package com.restaurant.pos.Iservice.impl;

import com.restaurant.pos.Iservice.AppAuthService;
import com.restaurant.pos.Iservice.EmailService;
import com.restaurant.pos.RequestDto.ForgotPasswordRequest;
import com.restaurant.pos.RequestDto.ResetPasswordRequest;
import com.restaurant.pos.RequestDto.VerifyOtpRequest;
import com.restaurant.pos.ResponseDto.*;
import com.restaurant.pos.entity.ForgotPasswordToken;
import com.restaurant.pos.entity.SignUpUser;
import com.restaurant.pos.entity.Staff;
import com.restaurant.pos.repository.ForgotPasswordTokenRepository;
import com.restaurant.pos.repository.SignUpUserRepository;
import com.restaurant.pos.repository.StaffRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.Random;
import java.util.UUID;

@Service
public class AppAuthServiceImpl implements AppAuthService {

    private static final Logger log = LoggerFactory.getLogger(AppAuthServiceImpl.class);

    @Autowired
    private SignUpUserRepository userRepository;

    @Autowired
    private StaffRepository staffRepository;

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
        Optional<SignUpUser> user = userRepository.findByEmailOrPhone(email);
        Optional<Staff> staff = staffRepository.findByEmailOrPhoneNumber(email, email);

        if (user.isEmpty() && staff.isEmpty()) {
            return new ApiResponse<OtpSendResponseData>(false, null, "Email not found.", 404);
        }

        String otp = generateOtp();
        tokenRepository.deleteByEmail(email); // Remove old tokens

        ForgotPasswordToken token = new ForgotPasswordToken(email, otp, LocalDateTime.now().plusMinutes(10));
        tokenRepository.save(token);

        String userName = user.isPresent() ? user.get().getName() : staff.get().getName();
        try {
            emailService.sendOtpEmail(email, otp, userName);
        } catch (Exception e) {
            log.error("Failed to send email to {}", email, e);
            return new ApiResponse<OtpSendResponseData>(false, null, "Failed to send OTP email.", 500);
        }

        return new ApiResponse<OtpSendResponseData>(true, new OtpSendResponseData(10, maskEmail(email)), "OTP has been sent to your email address.", 200);
    }

    @Override
    @Transactional
    public ApiResponse<OtpVerifyResponseData> verifyOtp(VerifyOtpRequest request) {
        Optional<ForgotPasswordToken> tokenOpt = tokenRepository.findByEmail(request.getEmail());

        if (tokenOpt.isEmpty() || !tokenOpt.get().getOtp().equals(request.getOtp())) {
            return new ApiResponse<OtpVerifyResponseData>(false, null, "Invalid OTP.", 400);
        }

        ForgotPasswordToken token = tokenOpt.get();
        if (token.getOtpExpiry().isBefore(LocalDateTime.now())) {
            return new ApiResponse<OtpVerifyResponseData>(false, null, "OTP has expired.", 400);
        }

        String resetToken = UUID.randomUUID().toString() + "-" + System.currentTimeMillis();
        token.setResetToken(resetToken);
        token.setTokenExpiry(LocalDateTime.now().plusMinutes(15));
        token.setIsOtpVerified(true);
        tokenRepository.save(token);

        return new ApiResponse<OtpVerifyResponseData>(true, new OtpVerifyResponseData(resetToken, 15, maskEmail(request.getEmail())), "OTP verified successfully.", 200);
    }

    @Override
    @Transactional
    public ApiResponse<ResetPasswordResponseData> resetPassword(ResetPasswordRequest request) {
        Optional<ForgotPasswordToken> tokenOpt = tokenRepository.findByResetToken(request.getResetToken());

        if (tokenOpt.isEmpty() || !tokenOpt.get().getIsOtpVerified()) {
            return new ApiResponse<ResetPasswordResponseData>(false, null, "Invalid or unverified reset token.", 400);
        }

        ForgotPasswordToken token = tokenOpt.get();
        if (token.getTokenExpiry().isBefore(LocalDateTime.now())) {
            return new ApiResponse<ResetPasswordResponseData>(false, null, "Reset token has expired.", 400);
        }

        Optional<SignUpUser> userOpt = userRepository.findByEmailOrPhone(token.getEmail());
        Optional<Staff> staffOpt = staffRepository.findByEmailOrPhoneNumber(token.getEmail(), token.getEmail());
        if (userOpt.isPresent()) {
            SignUpUser user = userOpt.get();
            user.setPassword(passwordEncoder.encode(request.getNewPassword()));
            userRepository.save(user);
            tokenRepository.delete(token); // Cleanup after success

            return new ApiResponse<ResetPasswordResponseData>(true, new ResetPasswordResponseData(maskEmail(token.getEmail())), "Password has been reset successfully. Please login with your new password.", 200);
        } else if (staffOpt.isPresent()) {
            Staff staff = staffOpt.get();
            staff.setPassword(passwordEncoder.encode(request.getNewPassword()));
            staffRepository.save(staff);
            tokenRepository.delete(token); // Cleanup after success

            return new ApiResponse<ResetPasswordResponseData>(true, new ResetPasswordResponseData(maskEmail(token.getEmail())), "Password has been reset successfully. Please login with your new password.", 200);
        }

        return new ApiResponse<ResetPasswordResponseData>(false, null, "User not found.", 404);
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
