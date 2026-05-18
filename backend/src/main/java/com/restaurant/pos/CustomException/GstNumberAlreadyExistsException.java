package com.restaurant.pos.CustomException;

public class GstNumberAlreadyExistsException extends RuntimeException {
    public GstNumberAlreadyExistsException(String message) {
        super(message);
    }
}
