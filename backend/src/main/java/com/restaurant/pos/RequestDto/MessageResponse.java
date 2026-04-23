package com.restaurant.pos.RequestDto;

public class MessageResponse {
	private Integer statusCode;
	private String message;

	public Integer getStatusCode() {
		return statusCode;
	}

	public void setStatusCode(Integer statusCode) {
		this.statusCode = statusCode;
	}

	public String getMessage() {
		return message;
	}

	public void setMessage(String message) {
		this.message = message;
	}

	public MessageResponse() {
		super();
		// TODO Auto-generated constructor stub
	}

	public MessageResponse(Integer statusCode, String message) {
		super();
		this.statusCode = statusCode;
		this.message = message;
	}

	@Override
	public String toString() {
		return "MessageResponse [statusCode=" + statusCode + ", message=" + message + "]";
	}

}
