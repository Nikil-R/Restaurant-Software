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

import com.restaurant.pos.Iservice.ITenantService;
import com.restaurant.pos.RequestDto.MessageResponse;
import com.restaurant.pos.RequestDto.TenantRequestDto;
import com.restaurant.pos.ResponseDto.TenantListResponseDto;
import com.restaurant.pos.ResponseDto.TenantResponseDto;
import com.restaurant.pos.ResponseDto.TenantResponsewthMessDto;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/tenants")
public class TenantController {

	private ITenantService tenantService;	

	@Autowired
	public TenantController(ITenantService tenantService) {
		super();
		this.tenantService = tenantService;
	}

	@PostMapping
	public ResponseEntity<TenantResponsewthMessDto> createTenant(@Valid @RequestBody TenantRequestDto reqDto) {
		TenantResponsewthMessDto response = tenantService.createTenant(reqDto);
		return new ResponseEntity<TenantResponsewthMessDto>(response, HttpStatus.CREATED);
	}

	@GetMapping
	public ResponseEntity<TenantListResponseDto> getAllTenants() {
		return new ResponseEntity<>(tenantService.getAllTenants(), HttpStatus.OK);
	}

	@GetMapping("/{id}")
	public ResponseEntity<TenantResponseDto> getTenantById(@PathVariable Integer id) {
		TenantResponseDto response = tenantService.getTenantById(id);
		return new ResponseEntity<>(response, HttpStatus.OK);
	}

	@PutMapping("/{id}")
	public ResponseEntity<TenantResponsewthMessDto> updateTenant(@PathVariable Integer id, @Valid @RequestBody TenantRequestDto reqDto) {
		TenantResponsewthMessDto response = tenantService.updateTenant(id, reqDto);
		return new ResponseEntity<>(response, HttpStatus.OK);
	}
	
	@DeleteMapping("/{id}")
	public ResponseEntity<TenantResponsewthMessDto> deleteTenant(@PathVariable Integer id) {
		TenantResponsewthMessDto response = tenantService.deleteTenant(id);
		return new ResponseEntity<>(response, HttpStatus.OK);
	}
}
