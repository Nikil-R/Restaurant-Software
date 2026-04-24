package com.restaurant.pos.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Data
@Table(name = "forgot_password_tokens")
public class ForgotPasswordToken {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String email;

    @Column(nullable = false)
    private String otp;

    @Column(unique = true)
    private String resetToken;

    @Column(nullable = false)
    private LocalDateTime otpExpiry;

    private LocalDateTime tokenExpiry;

    private Boolean isOtpVerified = false;

    private LocalDateTime createdAt = LocalDateTime.now();
    
    public ForgotPasswordToken() {}

    public ForgotPasswordToken(String email, String otp, LocalDateTime otpExpiry) {
        this.email = email;
        this.otp = otp;
        this.otpExpiry = otpExpiry;
        this.isOtpVerified = false;
        this.createdAt = LocalDateTime.now();
    }
}
