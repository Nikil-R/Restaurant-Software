package com.restaurant.pos.entity;

import java.time.LocalDateTime;


import org.hibernate.annotations.CreationTimestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "email_otp")
public class EmailOtp {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "user_id")
	private SignUpUser user;

	@Column(nullable = false)
	private String email;

	@Column(name = "otp_code", nullable = false, length = 10)
	private String otpCode;

	@Column(name = "expires_at", nullable = false)
	private LocalDateTime expiresAt;

	@Column(name = "is_used", nullable = false)
	private Boolean isUsed = false;

	@Column(name = "attempt_count", nullable = false)
	private Integer attemptCount = 0;

	@CreationTimestamp
	@Column(name = "created_at", updatable = false)
	private LocalDateTime createdAt;

	public Integer getId() {
		return id;
	}

	public void setId(Integer id) {
		this.id = id;
	}

	public SignUpUser getUser() {
		return user;
	}

	public void setUser(SignUpUser user) {
		this.user = user;
	}

	public String getEmail() {
		return email;
	}

	public void setEmail(String email) {
		this.email = email;
	}

	public String getOtpCode() {
		return otpCode;
	}

	public void setOtpCode(String otpCode) {
		this.otpCode = otpCode;
	}

	public LocalDateTime getExpiresAt() {
		return expiresAt;
	}

	public void setExpiresAt(LocalDateTime expiresAt) {
		this.expiresAt = expiresAt;
	}

	public Boolean getIsUsed() {
		return isUsed;
	}

	public void setIsUsed(Boolean isUsed) {
		this.isUsed = isUsed;
	}

	public Integer getAttemptCount() {
		return attemptCount;
	}

	public void setAttemptCount(Integer attemptCount) {
		this.attemptCount = attemptCount;
	}

	public LocalDateTime getCreatedAt() {
		return createdAt;
	}

	public void setCreatedAt(LocalDateTime createdAt) {
		this.createdAt = createdAt;
	}

	public EmailOtp() {
		super();
		// TODO Auto-generated constructor stub
	}

	public EmailOtp(Integer id, SignUpUser user, String email, String otpCode, LocalDateTime expiresAt, Boolean isUsed,
			Integer attemptCount, LocalDateTime createdAt) {
		super();
		this.id = id;
		this.user = user;
		this.email = email;
		this.otpCode = otpCode;
		this.expiresAt = expiresAt;
		this.isUsed = isUsed;
		this.attemptCount = attemptCount;
		this.createdAt = createdAt;
	}

	@Override
	public String toString() {
		return "EmailOtp [id=" + id + ", user=" + user + ", email=" + email + ", otpCode=" + otpCode + ", expiresAt="
				+ expiresAt + ", isUsed=" + isUsed + ", attemptCount=" + attemptCount + ", createdAt=" + createdAt
				+ "]";
	}

}
