package com.restaurant.pos.RequestDto;

import com.restaurant.pos.Enum.PaymentMethod;

public class OrderPaymentRequestDto {

    private PaymentMethod method;
    private Double amount;

    public PaymentMethod getMethod() {
        return method;
    }

    public void setMethod(PaymentMethod method) {
        this.method = method;
    }

    public Double getAmount() {
        return amount;
    }

    public void setAmount(Double amount) {
        this.amount = amount;
    }
}
