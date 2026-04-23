package com.restaurant.pos.ResponseDto;

// Used for POST Shift response — returns message + statusCode only
public class ShiftMessageDto {

	private String message;
	private Integer status;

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
}
