package com.restaurant.pos.ResponseDto;

import java.util.List;

public class ShiftListResponseDto {

	private String message;
	private Integer status;
	private List<ShiftDetailsDto> data;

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

	public List<ShiftDetailsDto> getData() {
		return data;
	}

	public void setData(List<ShiftDetailsDto> data) {
		this.data = data;
	}
}
