package com.restaurant.pos.Iservice;

import jakarta.mail.MessagingException;

public interface EmailService {
    void sendOtpEmail(String toEmail, String otp, String userName) throws MessagingException;
}
