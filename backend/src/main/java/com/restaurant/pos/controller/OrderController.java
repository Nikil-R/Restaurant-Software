package com.restaurant.pos.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.restaurant.pos.Iservice.IOrdersService;
import com.restaurant.pos.RequestDto.OrderPaymentRequestDto;
import com.restaurant.pos.RequestDto.OrderStatusUpdateDto;
import com.restaurant.pos.RequestDto.OrdersRequestDto;
import com.restaurant.pos.ResponseDto.OrderResponseDto;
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

	@GetMapping("/today")
	public ResponseEntity<List<OrderResponseDto>> getTodaysOrders() {
		return new ResponseEntity<>(orderservice.getAllOrdersForToday(), HttpStatus.OK);
	}

	@GetMapping("/all")
	public ResponseEntity<List<OrderResponseDto>> getAllOrders() {
		return new ResponseEntity<>(orderservice.getAllOrders(), HttpStatus.OK);
	}

	@PutMapping("/{orderId}/status")
	public ResponseEntity<OrdersMessResponseDto> updateOrderStatus(@PathVariable Integer orderId,
			@RequestBody OrderStatusUpdateDto statusDto) {
		return new ResponseEntity<>(orderservice.updateOrderStatus(orderId, statusDto), HttpStatus.OK);
	}

//	@PostMapping("/{orderId}/pay")
//	public ResponseEntity<OrdersMessResponseDto> processPayment(@PathVariable Integer orderId,
//			@RequestBody List<OrderPaymentRequestDto> payments) {
//		return new ResponseEntity<>(orderservice.processPayment(orderId, payments), HttpStatus.OK);
//	}
}

