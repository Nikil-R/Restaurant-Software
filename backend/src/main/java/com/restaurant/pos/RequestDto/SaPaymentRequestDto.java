package com.restaurant.pos.RequestDto;

import java.math.BigDecimal;
import com.restaurant.pos.Enum.SaPaymentMethod;

public class SaPaymentRequestDto {

	private Integer tenantId;
	private Integer subscriptionId;
	private BigDecimal amount;
	private String transactionId;
	private SaPaymentMethod paymentMethod;
	private Integer graceDays;

	// Getters and Setters
	public Integer getTenantId() {
		return tenantId;
	}

	public void setTenantId(Integer tenantId) {
		this.tenantId = tenantId;
	}

	public Integer getSubscriptionId() {
		return subscriptionId;
	}

	public void setSubscriptionId(Integer subscriptionId) {
		this.subscriptionId = subscriptionId;
	}

	public BigDecimal getAmount() {
		return amount;
	}

	public void setAmount(BigDecimal amount) {
		this.amount = amount;
	}

	public String getTransactionId() {
		return transactionId;
	}

	public void setTransactionId(String transactionId) {
		this.transactionId = transactionId;
	}

	public SaPaymentMethod getPaymentMethod() {
		return paymentMethod;
	}

	public void setPaymentMethod(SaPaymentMethod paymentMethod) {
		this.paymentMethod = paymentMethod;
	}

	public Integer getGraceDays() {
		return graceDays;
	}

	public void setGraceDays(Integer graceDays) {
		this.graceDays = graceDays;
	}

}
