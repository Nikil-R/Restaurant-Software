package com.restaurant.pos.repository;

import com.restaurant.pos.entity.ForgotPasswordToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ForgotPasswordTokenRepository extends JpaRepository<ForgotPasswordToken, Long> {
    Optional<ForgotPasswordToken> findByEmail(String email);
    Optional<ForgotPasswordToken> findByResetToken(String resetToken);
    void deleteByEmail(String email);
}
