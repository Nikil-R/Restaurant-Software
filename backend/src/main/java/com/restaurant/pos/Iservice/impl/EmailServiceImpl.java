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
    public void sendOtpEmail(String toEmail, String otp) throws MessagingException {
        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true);

        helper.setTo(toEmail);
        helper.setSubject("Password Reset OTP");
        
        String htmlContent = "<h3>Verify your email address</h3>"
                + "<p>Use the following OTP to reset your password. This OTP is valid for 10 minutes.</p>"
                + "<h2 style='color: #4CAF50;'>" + otp + "</h2>"
                + "<p>If you didn't request this, please ignore this email.</p>";
        
        helper.setText(htmlContent, true);
        mailSender.send(message);
    }
}
