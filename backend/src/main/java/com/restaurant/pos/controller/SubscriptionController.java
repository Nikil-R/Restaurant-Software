package com.restaurant.pos.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.restaurant.pos.Iservice.ISubscriptionService;
import com.restaurant.pos.RequestDto.SubscriptionRequestDto;
import com.restaurant.pos.ResponseDto.SubscriptionListResponseDto;
import com.restaurant.pos.ResponseDto.SubscriptionResponseDto;
import com.restaurant.pos.ResponseDto.SubscriptionResponseMessDto;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/subs")
public class SubscriptionController {

	private ISubscriptionService SubscriptionService;

	@Autowired
	public SubscriptionController(ISubscriptionService iSubscriptionService) {
		super();
		this.SubscriptionService = iSubscriptionService;
	}

	@PostMapping
	public ResponseEntity<SubscriptionResponseMessDto> addSubscription(
			@Valid @RequestBody SubscriptionRequestDto subsRequestDto) {
		return new ResponseEntity<SubscriptionResponseMessDto>(SubscriptionService.createSubscriptions(subsRequestDto),
				HttpStatus.CREATED);
	}

	@GetMapping
	public ResponseEntity<SubscriptionListResponseDto> getALLSubscriptions() {
		return new ResponseEntity<>(SubscriptionService.getAllSubscription(), HttpStatus.OK);
	}
	
	@GetMapping("/{id}")
	public ResponseEntity<SubscriptionResponseDto> getSubscriptionById(@PathVariable("id") Integer subsId) {
		SubscriptionResponseDto dto = SubscriptionService.getSubscriptionById(subsId);
		return new ResponseEntity<SubscriptionResponseDto>(dto, HttpStatus.OK);
	}

	@PutMapping("/{id}")
	public ResponseEntity<SubscriptionResponseMessDto> updateSubscription(@PathVariable("id") Integer subsId,
			@Valid @RequestBody SubscriptionRequestDto subsRequestDto) {
		return new ResponseEntity<SubscriptionResponseMessDto>(
				SubscriptionService.updateSubscription(subsId, subsRequestDto), HttpStatus.OK);
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<SubscriptionResponseMessDto> removeSubscription(@PathVariable("id") Integer subsId) {
		return new ResponseEntity<SubscriptionResponseMessDto>(SubscriptionService.deleteSubscription(subsId),
				HttpStatus.OK);
	}

}
