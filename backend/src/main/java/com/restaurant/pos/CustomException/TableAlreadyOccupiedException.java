package com.restaurant.pos.CustomException;

public class TableAlreadyOccupiedException extends RuntimeException {
	public TableAlreadyOccupiedException(String message) {
		super(message);
	}
}
