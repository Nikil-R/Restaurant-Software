package com.restaurant.pos.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.restaurant.pos.Iservice.IDineInService;
import com.restaurant.pos.RequestDto.DineInRequestDto;
import com.restaurant.pos.RequestDto.DineInUpdateRequestDto;
import com.restaurant.pos.ResponseDto.DineInListResponseDto;
import com.restaurant.pos.ResponseDto.DineInResponseDto;
import com.restaurant.pos.ResponseDto.DineInResponseWithMessDto;

@RestController
@RequestMapping("/dineIn")
public class DineInController {

	private final IDineInService dineInService;

	public DineInController(IDineInService dineInService) {
		this.dineInService = dineInService;
	}

	@PostMapping()
	public ResponseEntity<DineInResponseWithMessDto> addDineInTable(@RequestBody DineInRequestDto dineInRequestDto) {
		return new ResponseEntity<DineInResponseWithMessDto>(dineInService.registerDineInTable(dineInRequestDto),
				HttpStatus.OK);
	}

	@GetMapping()
	public ResponseEntity<DineInListResponseDto> getAllDineInTable() {
		return new ResponseEntity<DineInListResponseDto>(dineInService.findDineInTableAll(), HttpStatus.OK);
	}

	@GetMapping("/{id}")
	public ResponseEntity<DineInResponseDto> getDineInTableById(@PathVariable Integer id) {
		return new ResponseEntity<DineInResponseDto>(dineInService.findDineInTableById(id), HttpStatus.OK);
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<DineInResponseWithMessDto> deleteDineInTableById(@PathVariable Integer id) {
		return new ResponseEntity<DineInResponseWithMessDto>(dineInService.deleteDineInTableById(id), HttpStatus.OK);
	}

	@PutMapping("/{id}")
	public ResponseEntity<DineInResponseWithMessDto> updateDineInTableById(	@RequestBody DineInUpdateRequestDto dineInRequestDto, @PathVariable Integer id) {
		return new ResponseEntity<DineInResponseWithMessDto>(dineInService.updateDineInTableByID(id, dineInRequestDto),
				HttpStatus.OK);
	}

	@PatchMapping("/{id}/{name}")
	public ResponseEntity<DineInResponseWithMessDto> UpdateDineInTableName(@PathVariable Integer id,@PathVariable String name) {
		return new ResponseEntity<DineInResponseWithMessDto>(dineInService.updateDineInTableName(id, name),
				HttpStatus.OK);
	}

}
