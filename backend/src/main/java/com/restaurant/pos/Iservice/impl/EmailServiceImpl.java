package com.restaurant.pos.Iservice.impl;

import com.restaurant.pos.Iservice.EmailService;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
public class EmailServiceImpl implements EmailService {

    @Autowired
    private JavaMailSender mailSender;

    @Override
    public void sendOtpEmail(String toEmail, String otp, String userName) throws MessagingException {
        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true);

        helper.setTo(toEmail);
        helper.setSubject("RestaurantOS - Password Reset OTP");

        String htmlContent = "<div style='font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;'>"
                + "<div style='text-align: center; margin-bottom: 20px;'>"
                + "<h1 style='color: #4CAF50; margin: 0;'>RestaurantOS</h1>"
                + "<p style='color: #666; font-size: 14px;'>Restaurant Management System</p>"
                + "</div>"
                + "<hr style='border: 0; border-top: 1px solid #eee;'>"
                + "<h3>Hello " + userName + ",</h3>"
                + "<p style='color: #333; line-height: 1.5;'>We received a request to reset your password. Please use the following <b>OTP (One-Time Password)</b> to complete the process:</p>"
                + "<div style='background-color: #f9f9f9; padding: 20px; text-align: center; border-radius: 8px; margin: 20px 0; border: 1px dashed #4CAF50;'>"
                + "<h2 style='color: #4CAF50; font-size: 32px; letter-spacing: 5px; margin: 0;'>" + otp + "</h2>"
                + "<p style='color: #888; font-size: 12px; margin-top: 10px;'>Valid for 10 minutes</p>"
                + "</div>"
                + "<div style='background-color: #fff9e6; padding: 15px; border-left: 4px solid #ffc107; margin-bottom: 20px;'>"
                + "<h4 style='color: #856404; margin: 0 0 5px 0;'>⚠️ Important Security Information:</h4>"
                + "<ul style='color: #856404; font-size: 13px; padding-left: 20px; margin: 0;'>"
                + "<li>This OTP will expire in 10 minutes.</li>"
                + "<li>Do not share this code with anyone.</li>"
                + "<li>If you didn't request this, please ignore this email. Your account remains secure.</li>"
                + "</ul>"
                + "</div>"
                + "<p style='color: #666; font-size: 12px; text-align: center; margin-top: 30px;'>"
                + "© 2026 RestaurantOS. All rights reserved."
                + "</p>"
                + "</div>";

        helper.setText(htmlContent, true);
        mailSender.send(message);
    }
}
