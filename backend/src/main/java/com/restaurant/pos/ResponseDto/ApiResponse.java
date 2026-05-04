package com.restaurant.pos.ResponseDto;

public class ApiResponse<T> {

	private boolean success;
	private T data;
	private String message;
	private Integer statusCode;

	// Default constructor
	public ApiResponse() {
		super();
	}

	// Constructor without data
	public ApiResponse(boolean success, String message, Integer statusCode) {
		super();
		this.success = success;
		this.message = message;
		this.statusCode = statusCode;
	}

	// Full constructor
	public ApiResponse(boolean success, T data, String message, Integer statusCode) {
		super();
		this.success = success;
		this.data = data;
		this.message = message;
		this.statusCode = statusCode;
	}

	// Getters and Setters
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
}