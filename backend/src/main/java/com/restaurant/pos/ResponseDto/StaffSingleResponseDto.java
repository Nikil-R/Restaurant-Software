package com.restaurant.pos.ResponseDto;

import java.util.List;

import com.restaurant.pos.Enum.Role;
import com.restaurant.pos.Enum.StaffStatus;

// Used for GET BY ID Staff — separate DTO with full staff details
public class StaffSingleResponseDto {

	private String message;
	private Integer status;
	private Integer staffId;
	private String name;
	private String email;
	private Role role;
	private StaffStatus staffStatus;
	private String avatarUrl;
	private Boolean isActive;
	private String phoneNumber;
	private String initials;
	private List<ShiftDetailsDto> shifts;

	// Getters and Setters
	public String getMessage() {
		return message;
	}

	public void setMessage(String message) {
		this.message = message;
	}

	public Integer getStatus() {
		return status;
	}

	public void setStatus(Integer status) {
		this.status = status;
	}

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

	public Role getRole() {
		return role;
	}

	public void setRole(Role role) {
		this.role = role;
	}

	public StaffStatus getStaffStatus() {
		return staffStatus;
	}

	public void setStaffStatus(StaffStatus staffStatus) {
		this.staffStatus = staffStatus;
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

	public String getInitials() {
		return initials;
	}

	public void setInitials(String initials) {
		this.initials = initials;
	}

	public List<ShiftDetailsDto> getShifts() {
		return shifts;
	}

	public void setShifts(List<ShiftDetailsDto> shifts) {
		this.shifts = shifts;
	}
}
