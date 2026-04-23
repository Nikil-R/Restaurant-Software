package com.restaurant.pos.ResponseDto;

// for Response for Post method AddDineInTable
// tht is the good project
public class DineInResponseWithMessDto {

	private String message;// successfully_CreatedTable

	private Integer status;	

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
