package com.restaurant.pos.CustomException;

public class PaymentNotDoneException extends RuntimeException {

	public PaymentNotDoneException(String message) {
		super(message);
	}

}
