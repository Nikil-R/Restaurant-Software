package com.restaurant.pos.ResponseDto;

import java.util.List;

public class SubscriptionListResponseDto {
	private String message;
	private Integer statusCode;
	private List<SubscriptionResponseDto> data;

	public String getMessage() {
		return message;
	}

	public void setMessage(String message) {
		this.message = message;
	}

	public Integer getStatusCode() {
		return statusCode;
	}

	public void setStatusCode(Integer statusCode) {
		this.statusCode = statusCode;
	}

	public List<SubscriptionResponseDto> getData() {
		return data;
	}

	public void setData(List<SubscriptionResponseDto> data) {
		this.data = data;
	}
}
