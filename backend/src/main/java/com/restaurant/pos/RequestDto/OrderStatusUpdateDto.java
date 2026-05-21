package com.restaurant.pos.RequestDto;

import com.restaurant.pos.Enum.OrderStatus;

public class OrderStatusUpdateDto {

	private OrderStatus status;

	public OrderStatus getStatus() {
		return status;
	}

	public void setStatus(OrderStatus status) {
		this.status = status;
	}

}
