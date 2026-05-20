package com.restaurant.pos.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.restaurant.pos.Iservice.ISaPaymentService;
import com.restaurant.pos.RequestDto.SaPaymentRequestDto;
import com.restaurant.pos.ResponseDto.SaPaymentResponseWithMessDto;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/payments")
public class SaPaymentController {

	private ISaPaymentService iSaPaymentService;
	
	@Autowired
	public SaPaymentController(ISaPaymentService iSaPaymentService) {
		super();
		this.iSaPaymentService = iSaPaymentService;
	}
	
	@PostMapping()
	public ResponseEntity<SaPaymentResponseWithMessDto> processPayment(@Valid @RequestBody SaPaymentRequestDto reqDto) {
		SaPaymentResponseWithMessDto response = iSaPaymentService.processPaymentAndActivateSubscription(reqDto);
		return ResponseEntity.status(response.getStatusCode()).body(response);
	}
}
