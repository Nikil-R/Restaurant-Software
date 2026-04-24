package com.restaurant.pos.ResponseDto;

public class OrdersMessResponseDto {

	private String message;

	private Integer StatusCode;

	public String getMessage() {
		return message;
	}

	public void setMessage(String message) {
		this.message = message;
	}

	public Integer getStatusCode() {
		return StatusCode;
	}

	public void setStatusCode(Integer statusCode) {
		StatusCode = statusCode;
	}

}
