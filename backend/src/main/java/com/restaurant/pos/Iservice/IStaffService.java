package com.restaurant.pos.Iservice;

import org.springframework.web.multipart.MultipartFile;

import com.restaurant.pos.RequestDto.StaffRequestDto;
import com.restaurant.pos.RequestDto.StaffUpdateRequestDto;
import com.restaurant.pos.ResponseDto.StaffListResponseDto;
import com.restaurant.pos.ResponseDto.StaffResponseWithMessageDto;
import com.restaurant.pos.ResponseDto.StaffSingleResponseDto;
import com.restaurant.pos.entity.Staff;

public interface IStaffService {

	// POST — create staff (with optional profile image)
	StaffResponseWithMessageDto createStaff(StaffRequestDto staffRequestDto);

	// GET ALL — list all active staff
	StaffListResponseDto getAllStaff();

	// GET BY ID — get a single active staff by ID
	StaffSingleResponseDto getStaffById(Integer staffId);

	// PUT — update staff by ID
	StaffResponseWithMessageDto updateStaff(Integer staffId, StaffUpdateRequestDto staffUpdateRequestDto);

	// DELETE — soft delete staff (set isActive = false)
	StaffResponseWithMessageDto deleteStaff(Integer staffId);

	// PATCH — update profile picture (upload to S3, save URL in DB)
	StaffResponseWithMessageDto updateProfilePicture(Integer staffId, MultipartFile file);

	void updateStaffStatus(Staff staff);

	void calculateAndSetStatus(Staff staff);
}
