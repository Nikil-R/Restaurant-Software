package com.restaurant.pos.ResponseDto;

import com.restaurant.pos.Enum.StaffStatus;
import com.restaurant.pos.Enum.Staffroles;

// Used for individual staff details inside the getAll list
public class StaffDetailsDto {

	private Integer staffId;
	private String name;
	private String email;
	private Staffroles role;
	private StaffStatus status;
	private String avatarUrl;
	private Boolean isActive;
	private String phoneNumber;

	// Getters and Setters
	public Integer getStaffId() {
		return staffId;
	}

	public void setStaffId(Integer staffId) {
		this.staffId = staffId;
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

	public String getAvatarUrl() {
		return avatarUrl;
	}

	public void setAvatarUrl(String avatarUrl) {
		this.avatarUrl = avatarUrl;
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
}
