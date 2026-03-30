package com.restaurant.pos.ResponseDto;

import java.time.LocalDateTime;

import com.restaurant.pos.Enum.Role;

public class SignupResponseDto {

	private Integer id;
	private String name;
	private String email;
	private String phone;
	private Role role;
	private Boolean isActive;
	private LocalDateTime createdAt;

	public Integer getId() {
		return id;
	}

	public void setId(Integer id) {
		this.id = id;
	}

	public String getName() {
		return name;
	}

	public void setName(String name) {
		this.name = name;
	}

	public String getEmail() {
		return email;
	}

	public void setEmail(String email) {
		this.email = email;
	}

	public String getPhone() {
		return phone;
	}

	public void setPhone(String phone) {
		this.phone = phone;
	}

	public Role getRole() {
		return role;
	}

	public void setRole(Role role) {
		this.role = role;
	}

	public Boolean getIsActive() {
		return isActive;
	}

	public void setIsActive(Boolean isActive) {
		this.isActive = isActive;
	}

	public LocalDateTime getCreatedAt() {
		return createdAt;
	}

	public void setCreatedAt(LocalDateTime createdAt) {
		this.createdAt = createdAt;
	}

	public SignupResponseDto() {
		super();
		// TODO Auto-generated constructor stub
	}

	public SignupResponseDto(Integer id, String name, String email, String phone, Role role, Boolean isActive,
			LocalDateTime createdAt) {
		super();
		this.id = id;
		this.name = name;
		this.email = email;
		this.phone = phone;
		this.role = role;
		this.isActive = isActive;
		this.createdAt = createdAt;
	}

	@Override
	public String toString() {
		return "SignupResponseDto [id=" + id + ", name=" + name + ", email=" + email + ", phone=" + phone + ", role="
				+ role + ", isActive=" + isActive + ", createdAt=" + createdAt + "]";
	}

}
