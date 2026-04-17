package com.restaurant.pos.RequestDto;

import org.springframework.web.multipart.MultipartFile;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

import com.restaurant.pos.Enum.StaffStatus;
import com.restaurant.pos.Enum.Staffroles;

public class StaffRequestDto {

	private String name;
	private String email;
	private Staffroles role;

	@NotBlank(message = "Phone number is required")
	@Pattern(regexp = "^\\d{10}$", message = "Phone number must be exactly 10 digits")
	private String phoneNumber;

	private String shifts; // JSON string of ShiftRequestDto array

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



	public MultipartFile getFile() {
		return file;
	}

	public void setFile(MultipartFile file) {
		this.file = file;
	}

	public String getPhoneNumber() {
		return phoneNumber;
	}

	public void setPhoneNumber(String phoneNumber) {
		this.phoneNumber = phoneNumber;
	}

	public String getShifts() {
		return shifts;
	}

	public void setShifts(String shifts) {
		this.shifts = shifts;
	}
}
