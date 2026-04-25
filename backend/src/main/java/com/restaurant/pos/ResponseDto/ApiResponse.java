package com.restaurant.pos.ResponseDto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class ApiResponse<T> {
	private boolean success;
	private T data;
	private String message;
	private Integer statusCode;

	public ApiResponse(boolean success, String message, Integer statusCode) {
		this.success = success;
		this.message = message;
		this.statusCode = statusCode;
	}

	public boolean isSuccess() {
		return success;
	}

	public void setSuccess(boolean success) {
		this.success = success;
	}

	public T getData() {
		return data;
	}

	public void setData(T data) {
		this.data = data;
	}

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

	public ApiResponse(boolean success, T data, String message, Integer statusCode) {
		super();
		this.success = success;
		this.data = data;
		this.message = message;
		this.statusCode = statusCode;
	}

	public ApiResponse() {
		super();
		// TODO Auto-generated constructor stub
	}

}
