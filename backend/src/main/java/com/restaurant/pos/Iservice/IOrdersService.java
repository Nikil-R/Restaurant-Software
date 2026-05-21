package com.restaurant.pos.Iservice;

import java.util.List;

import com.restaurant.pos.RequestDto.OrdersRequestDto;
import com.restaurant.pos.RequestDto.OrderStatusUpdateDto;
import com.restaurant.pos.ResponseDto.OrderResponseDto;
import com.restaurant.pos.ResponseDto.OrdersMessResponseDto;

public interface IOrdersService {
	
	OrdersMessResponseDto createOrder(OrdersRequestDto orderRequestDto);
	
	List<OrderResponseDto> getAllOrders();
	
	List<OrderResponseDto> getAllOrdersForToday();
	
	OrdersMessResponseDto processPayment(Integer orderId, List<com.restaurant.pos.RequestDto.OrderPaymentRequestDto> payments);

	OrdersMessResponseDto updateOrderStatus(Integer orderId, OrderStatusUpdateDto statusDto);
}
