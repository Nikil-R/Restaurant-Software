package com.restaurant.pos.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.restaurant.pos.Iservice.IStaffService;
import com.restaurant.pos.RequestDto.StaffRequestDto;
import com.restaurant.pos.RequestDto.StaffUpdateRequestDto;
import com.restaurant.pos.ResponseDto.StaffListResponseDto;
import com.restaurant.pos.ResponseDto.StaffResponseWithMessageDto;
import com.restaurant.pos.ResponseDto.StaffSingleResponseDto;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/staff")
public class StaffController {

	private final IStaffService staffService;

	@Autowired
	public StaffController(IStaffService staffService) {
		this.staffService = staffService;
	}

	// POST — Create Staff (form-data: fields + optional image file)
	@PostMapping
	public ResponseEntity<StaffResponseWithMessageDto> createStaff(@Valid @ModelAttribute StaffRequestDto staffRequestDto) {
		StaffResponseWithMessageDto response = staffService.createStaff(staffRequestDto);
		return new ResponseEntity<>(response, HttpStatus.OK);
	}

	// GET ALL — List all active staff
	@GetMapping
	public ResponseEntity<StaffListResponseDto> getAllStaff() {
		StaffListResponseDto response = staffService.getAllStaff();
		return new ResponseEntity<>(response, HttpStatus.OK);
	}

	// GET BY ID — Get single staff member
	@GetMapping("/{staffId}")
	public ResponseEntity<StaffSingleResponseDto> getStaffById(@PathVariable Integer staffId) {
		StaffSingleResponseDto response = staffService.getStaffById(staffId);
		return new ResponseEntity<>(response, HttpStatus.OK);
	}

	// PUT — Update staff by ID
	@PutMapping("/{staffId}")
	public ResponseEntity<StaffResponseWithMessageDto> updateStaff(@PathVariable Integer staffId,
			@RequestBody StaffUpdateRequestDto staffUpdateRequestDto) {
		StaffResponseWithMessageDto response = staffService.updateStaff(staffId, staffUpdateRequestDto);
		return new ResponseEntity<>(response, HttpStatus.OK);
	}

	// DELETE — Soft delete staff (set isActive = false)
	@DeleteMapping("/{staffId}")
	public ResponseEntity<StaffResponseWithMessageDto> deleteStaff(@PathVariable Integer staffId) {
		StaffResponseWithMessageDto response = staffService.deleteStaff(staffId);
		return new ResponseEntity<>(response, HttpStatus.OK);
	}

	// PATCH — Update profile picture (upload to S3, save URL in DB)
	@PatchMapping("/{staffId}/avatar")
	public ResponseEntity<StaffResponseWithMessageDto> updateProfilePicture(@PathVariable Integer staffId,
			@RequestParam("file") MultipartFile file) {
		StaffResponseWithMessageDto response = staffService.updateProfilePicture(staffId, file);
		return new ResponseEntity<>(response, HttpStatus.OK);
	}
}
