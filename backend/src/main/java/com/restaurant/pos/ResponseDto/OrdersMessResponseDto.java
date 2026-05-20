package com.restaurant.pos.ResponseDto;

import com.fasterxml.jackson.annotation.JsonInclude;

@JsonInclude(JsonInclude.Include.NON_NULL)
public class OrdersMessResponseDto {

	private String message;

	private Integer StatusCode;

	private String lowStockWarning;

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

	public String getLowStockWarning() {
		return lowStockWarning;
	}

	public void setLowStockWarning(String lowStockWarning) {
		this.lowStockWarning = lowStockWarning;
	}

}
