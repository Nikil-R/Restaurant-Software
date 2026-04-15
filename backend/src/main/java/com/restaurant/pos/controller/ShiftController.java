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

import com.restaurant.pos.Iservice.IShiftService;
import com.restaurant.pos.RequestDto.ShiftRequestDto;
import com.restaurant.pos.RequestDto.ShiftUpdateRequestDto;
import com.restaurant.pos.ResponseDto.ShiftListResponseDto;
import com.restaurant.pos.ResponseDto.ShiftMessageDto;
import com.restaurant.pos.ResponseDto.ShiftResponseWithMessageDto;
import com.restaurant.pos.ResponseDto.ShiftSingleResponseDto;

@RestController
@RequestMapping("/api/v1/shifts")
public class ShiftController {

	private final IShiftService shiftService;

	@Autowired
	public ShiftController(IShiftService shiftService) {
		this.shiftService = shiftService;
	}

	@PostMapping
	public ResponseEntity<ShiftMessageDto> createShift(@RequestBody ShiftRequestDto shiftRequestDto) {
		ShiftMessageDto response = shiftService.createShift(shiftRequestDto);
		return new ResponseEntity<>(response, HttpStatus.OK);
	}

	@GetMapping
	public ResponseEntity<ShiftListResponseDto> getAllShifts() {
		ShiftListResponseDto response = shiftService.getAllShifts();
		return new ResponseEntity<>(response, HttpStatus.OK);
	}

	@GetMapping("/{shiftId}")
	public ResponseEntity<ShiftSingleResponseDto> getShiftById(@PathVariable Integer shiftId) {
		ShiftSingleResponseDto response = shiftService.getShiftById(shiftId);
		return new ResponseEntity<>(response, HttpStatus.OK);
	}

	@PutMapping("/{shiftId}")
	public ResponseEntity<ShiftResponseWithMessageDto> updateShift(@PathVariable Integer shiftId,
			@RequestBody ShiftUpdateRequestDto shiftUpdateRequestDto) {
		ShiftResponseWithMessageDto response = shiftService.updateShift(shiftId, shiftUpdateRequestDto);
		return new ResponseEntity<>(response, HttpStatus.OK);
	}

	@DeleteMapping("/{shiftId}")
	public ResponseEntity<ShiftResponseWithMessageDto> deleteShift(@PathVariable Integer shiftId) {
		ShiftResponseWithMessageDto response = shiftService.deleteShift(shiftId);
		return new ResponseEntity<>(response, HttpStatus.OK);
	}
}
