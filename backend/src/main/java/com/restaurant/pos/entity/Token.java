package com.restaurant.pos.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;
import java.time.LocalDateTime;

@Entity
@Table(name = "tokens")
public class Token {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "access_token", nullable = false, length = 512, unique = true)
	private String accessToken;

	@Column(name = "ip_address", length = 45)
	private String ipAddress;

	@Column(name = "is_active", nullable = false)
	private Boolean isActive;

	@Column(name = "expires_at", nullable = false)
	private LocalDateTime expiresAt;

	@CreationTimestamp
	@Column(name = "created_at", updatable = false)
	private LocalDateTime createdAt;

	// Realtionship (1) user has (M) tokens
	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "user_id", nullable = true)
	private SignUpUser user;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "staff_id", nullable = true)
	private Staff staff;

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

	public Staff getStaff() {
		return staff;
	}

	public void setStaff(Staff staff) {
		this.staff = staff;
	}

	public String getAccessToken() {
		return accessToken;
	}

	public void setAccessToken(String accessToken) {
		this.accessToken = accessToken;
	}

	public String getIpAddress() {
		return ipAddress;
	}

	public void setIpAddress(String ipAddress) {
		this.ipAddress = ipAddress;
	}

	public Boolean getIsActive() {
		return isActive;
	}

	public void setIsActive(Boolean isActive) {
		this.isActive = isActive;
	}

	public LocalDateTime getExpiresAt() {
		return expiresAt;
	}

	public void setExpiresAt(LocalDateTime expiresAt) {
		this.expiresAt = expiresAt;
	}

	public LocalDateTime getCreatedAt() {
		return createdAt;
	}

	public void setCreatedAt(LocalDateTime createdAt) {
		this.createdAt = createdAt;
	}

	public Token() {
		super();
		// TODO Auto-generated constructor stub
	}

	public Token(Integer id, String accessToken, String ipAddress, Boolean isActive, LocalDateTime expiresAt,
			LocalDateTime createdAt, SignUpUser user) {
		super();
		this.id = id;
		this.accessToken = accessToken;
		this.ipAddress = ipAddress;
		this.isActive = isActive;
		this.expiresAt = expiresAt;
		this.createdAt = createdAt;
		this.user = user;
	}

	@Override
	public String toString() {
		return "Token [id=" + id + ", accessToken=" + accessToken + ", ipAddress=" + ipAddress + ", isActive="
				+ isActive + ", expiresAt=" + expiresAt + ", createdAt=" + createdAt + ", user=" + user + "]";
	}

}
