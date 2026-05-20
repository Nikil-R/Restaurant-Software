package com.restaurant.pos.ResponseDto;

import java.util.List;

public class TenantListResponseDto {

	private String message;
	private Integer statusCode;
	private List<TenantResponseDto> data;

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

	public List<TenantResponseDto> getData() {
		return data;
	}

	public void setData(List<TenantResponseDto> data) {
		this.data = data;
	}

}
