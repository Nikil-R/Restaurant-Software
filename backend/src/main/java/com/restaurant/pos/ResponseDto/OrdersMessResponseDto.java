package com.restaurant.pos.ResponseDto;

import java.util.List;

public class OrdersMessResponseDto {

	private String message;

	private Integer StatusCode;

	/**
	 * Low-stock warnings collected while processing this order.
	 * Each entry is a human-readable alert like:
	 * "⚠ LOW STOCK ALERT: 'Burger Bun' has only 8.0 units left (threshold: 10.0)"
	 * Will be null / empty when no item hit its alert threshold.
	 */
	private List<String> lowStockWarnings;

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

	public List<String> getLowStockWarnings() {
		return lowStockWarnings;
	}

	public void setLowStockWarnings(List<String> lowStockWarnings) {
		this.lowStockWarnings = lowStockWarnings;
	}

}
