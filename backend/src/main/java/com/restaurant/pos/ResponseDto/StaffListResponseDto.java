package com.restaurant.pos.ResponseDto;

import java.util.List;

// Used for GET ALL Staff — one-time message + statusCode + list of StaffDetailsDto
public class StaffListResponseDto {

	private String message;
	private Integer status;
	private List<StaffDetailsDto> staffList;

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

	public List<StaffDetailsDto> getStaffList() {
		return staffList;
	}

	public void setStaffList(List<StaffDetailsDto> staffList) {
		this.staffList = staffList;
	}
}
