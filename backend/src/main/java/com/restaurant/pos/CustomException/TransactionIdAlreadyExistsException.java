package com.restaurant.pos.CustomException;

public class TransactionIdAlreadyExistsException extends RuntimeException {
	private static final long serialVersionUID = 1L;

	public TransactionIdAlreadyExistsException(String message) {
		super(message);
	}
}
