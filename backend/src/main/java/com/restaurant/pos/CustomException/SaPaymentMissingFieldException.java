package com.restaurant.pos.CustomException;

public class SaPaymentMissingFieldException extends RuntimeException {
    public SaPaymentMissingFieldException(String message) {
        super(message);
    }
}
