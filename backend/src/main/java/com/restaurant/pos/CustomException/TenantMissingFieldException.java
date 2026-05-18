package com.restaurant.pos.CustomException;

public class TenantMissingFieldException extends RuntimeException {
    public TenantMissingFieldException(String message) {
        super(message);
    }
}
