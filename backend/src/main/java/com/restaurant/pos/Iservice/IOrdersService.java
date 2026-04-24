package com.restaurant.pos.Iservice;

import com.restaurant.pos.RequestDto.OrdersRequestDto;
import com.restaurant.pos.ResponseDto.OrdersMessResponseDto;

public interface IOrdersService {
	
	OrdersMessResponseDto createOrder(OrdersRequestDto orderRequestDto);
	
//	getAllOrders();
}
