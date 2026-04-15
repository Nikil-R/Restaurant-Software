package com.restaurant.pos.RequestDto;

import org.springframework.web.multipart.MultipartFile;

import com.restaurant.pos.Enum.StaffStatus;
import com.restaurant.pos.Enum.Staffroles;

public class StaffRequestDto {

	private String name;
	private String email;
	private Staffroles role;
	private StaffStatus status;
	private MultipartFile file;

	// Getters and Setters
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

	public Staffroles getRole() {
		return role;
	}

	public void setRole(Staffroles role) {
		this.role = role;
	}

	public StaffStatus getStatus() {
		return status;
	}

	public void setStatus(StaffStatus status) {
		this.status = status;
	}

	public MultipartFile getFile() {
		return file;
	}

	public void setFile(MultipartFile file) {
		this.file = file;
	}
}
