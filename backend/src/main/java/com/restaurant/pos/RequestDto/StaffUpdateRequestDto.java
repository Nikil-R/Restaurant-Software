package com.restaurant.pos.RequestDto;

import com.restaurant.pos.Enum.StaffStatus;
import com.restaurant.pos.Enum.Staffroles;

public class StaffUpdateRequestDto {

	private String name;
	private String email;
	private Staffroles role;
	private StaffStatus status;
	private Boolean isActive;
	private String phoneNumber;

	private String shifts;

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

	public Boolean getIsActive() {
		return isActive;
	}

	public void setIsActive(Boolean isActive) {
		this.isActive = isActive;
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
