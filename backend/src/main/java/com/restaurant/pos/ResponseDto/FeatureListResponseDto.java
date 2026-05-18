package com.restaurant.pos.ResponseDto;

import java.util.List;

public class FeatureListResponseDto {
	private String message;
	private Integer statusCode;
	private List<FeatureResponseDto> data;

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

	public List<FeatureResponseDto> getData() {
		return data;
	}

	public void setData(List<FeatureResponseDto> data) {
		this.data = data;
	}
}
