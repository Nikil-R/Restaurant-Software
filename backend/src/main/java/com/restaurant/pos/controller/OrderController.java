package com.restaurant.pos.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.restaurant.pos.Iservice.IOrdersService;
import com.restaurant.pos.RequestDto.OrdersRequestDto;
import com.restaurant.pos.ResponseDto.OrdersMessResponseDto;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

	private IOrdersService orderservice;

	@Autowired
	public OrderController(IOrdersService orderservice) {
		super();
		this.orderservice = orderservice;
	}

	@PostMapping()
	public ResponseEntity<OrdersMessResponseDto> createOrder(@RequestBody OrdersRequestDto orderRequestDto) {
		return new ResponseEntity<OrdersMessResponseDto>(orderservice.createOrder(orderRequestDto), HttpStatus.CREATED);
	}
}
