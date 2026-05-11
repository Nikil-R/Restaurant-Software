package com.restaurant.pos.Iservice.impl;

import java.util.ArrayList;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.restaurant.pos.CustomException.ShiftNotFoundException;
import com.restaurant.pos.CustomException.StaffNotFoundException;
import com.restaurant.pos.Iservice.IShiftService;
import com.restaurant.pos.RequestDto.ShiftRequestDto;
import com.restaurant.pos.RequestDto.ShiftUpdateRequestDto;
import com.restaurant.pos.ResponseDto.ShiftDetailsDto;
import com.restaurant.pos.ResponseDto.ShiftListResponseDto;
import com.restaurant.pos.ResponseDto.ShiftMessageDto;
import com.restaurant.pos.ResponseDto.ShiftResponseWithMessageDto;
import com.restaurant.pos.ResponseDto.ShiftSingleResponseDto;
import com.restaurant.pos.entity.Shift;
import com.restaurant.pos.entity.Staff;
import com.restaurant.pos.repository.ShiftRepository;
import com.restaurant.pos.repository.StaffRepository;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ShiftServiceImpl implements IShiftService {

	private final ShiftRepository shiftRepository;
	private final StaffRepository staffRepository;
	private final com.restaurant.pos.Iservice.IStaffStatusService staffStatusService;

	@Autowired
	public ShiftServiceImpl(ShiftRepository shiftRepository, StaffRepository staffRepository, com.restaurant.pos.Iservice.IStaffStatusService staffStatusService) {
		this.shiftRepository = shiftRepository;
		this.staffRepository = staffRepository;
		this.staffStatusService = staffStatusService;
	}

	// ─── POST — Create Shift ───────────────────────────────────────────
	@Override
	public ShiftMessageDto createShift(ShiftRequestDto shiftRequestDto) {

		// Validate staff exists
		Staff staff = staffRepository.findByStaffIdAndIsActiveTrue(shiftRequestDto.getStaffId())
				.orElseThrow(() -> new StaffNotFoundException(
						"Staff not found with ID: " + shiftRequestDto.getStaffId()));

		Shift shift = new Shift();
		shift.setStaff(staff);
		shift.setStartTime(shiftRequestDto.getStartTime());
		shift.setEndTime(shiftRequestDto.getEndTime());
		shift.setShiftDay(shiftRequestDto.getShiftDay());
		shift.setStaffName(staff.getName()); // Set staffName for DB visibility
		shift.setIsActive(true);

		shiftRepository.save(shift);

		// Immediately update staff status
		staffStatusService.updateStaffStatus(staff);

		ShiftMessageDto response = new ShiftMessageDto();
		response.setMessage("Shift created successfully");
		response.setStatus(200);
		return response;
	}

	// ─── GET ALL — List all active shifts ──────────────────────────────
	@Transactional(readOnly = true )
	@Override
	public ShiftListResponseDto getAllShifts() {

		List<Shift> shiftEntities = shiftRepository.findAllByIsActiveTrue();

		List<ShiftDetailsDto> shiftDtoList = new ArrayList<>();
		for (Shift shift : shiftEntities) {
			ShiftDetailsDto dto = new ShiftDetailsDto();
			dto.setShiftId(shift.getShiftId());
			dto.setStaffId(shift.getStaff() != null ? shift.getStaff().getStaffId() : null);
			dto.setStaffName(shift.getStaff() != null ? shift.getStaff().getName() : null);
			dto.setStartTime(shift.getStartTime());
			dto.setEndTime(shift.getEndTime());
			dto.setShiftDay(shift.getShiftDay());
			dto.setIsActive(shift.getIsActive());
			shiftDtoList.add(dto);
		}

		ShiftListResponseDto response = new ShiftListResponseDto();
		response.setMessage("Shift list fetched successfully");
		response.setStatus(200);
		response.setData(shiftDtoList);
		return response;
	}

	// ─── GET BY ID — Get single shift ──────────────────────────────────
	@Override
	public ShiftSingleResponseDto getShiftById(Integer shiftId) {

		Shift shift = shiftRepository.findById(shiftId)
				.orElseThrow(() -> new ShiftNotFoundException("Shift not found with ID: " + shiftId));

		ShiftSingleResponseDto response = new ShiftSingleResponseDto();
		response.setMessage("Shift fetched successfully");
		response.setStatus(200);
		response.setShiftId(shift.getShiftId());
		response.setStaffName(shift.getStaff() != null ? shift.getStaff().getName() : null);
		response.setStaffId(shift.getStaff() != null ? shift.getStaff().getStaffId() : null);
		response.setStartTime(shift.getStartTime());
		response.setEndTime(shift.getEndTime());
		response.setShiftDay(shift.getShiftDay());
		response.setIsActive(shift.getIsActive());
		return response;
	}

	// ─── PUT — Update Shift ────────────────────────────────────────────
	@Override
	@Transactional
	public ShiftResponseWithMessageDto updateShift(Integer shiftId, ShiftUpdateRequestDto shiftUpdateRequestDto) {

		Shift existingShift = shiftRepository.findById(shiftId)
				.orElseThrow(() -> new ShiftNotFoundException("Shift not found with ID: " + shiftId));

		// If staffId is provided, validate and update staff reference
		if (shiftUpdateRequestDto.getStaffId() != null) {
			Staff staff = staffRepository.findByStaffIdAndIsActiveTrue(shiftUpdateRequestDto.getStaffId())
					.orElseThrow(() -> new StaffNotFoundException(
							"Staff not found with ID: " + shiftUpdateRequestDto.getStaffId()));
			existingShift.setStaff(staff);
			existingShift.setStaffName(staff.getName()); // Update staffName if staff changed
		}

		if (shiftUpdateRequestDto.getStartTime() != null)
			existingShift.setStartTime(shiftUpdateRequestDto.getStartTime());

		if (shiftUpdateRequestDto.getEndTime() != null)
			existingShift.setEndTime(shiftUpdateRequestDto.getEndTime());

		if (shiftUpdateRequestDto.getShiftDay() != null)
			existingShift.setShiftDay(shiftUpdateRequestDto.getShiftDay());

		if (shiftUpdateRequestDto.getIsActive() != null)
			existingShift.setIsActive(shiftUpdateRequestDto.getIsActive());

		shiftRepository.save(existingShift);

		// Immediately update staff status
		staffStatusService.updateStaffStatus(existingShift.getStaff());

		ShiftResponseWithMessageDto response = new ShiftResponseWithMessageDto();
		response.setMessage("Shift updated successfully with ID: " + shiftId);
		response.setStatus(200);
		return response;
	}

	// ─── DELETE — Delete Shift ─────────────────────────────────────────
	@Override
	@Transactional
	public ShiftResponseWithMessageDto deleteShift(Integer shiftId) {

		Shift existingShift = shiftRepository.findById(shiftId)
				.orElseThrow(() -> new ShiftNotFoundException("Shift not found with ID: " + shiftId));

		// Soft delete — set isActive to false
		existingShift.setIsActive(false);
		shiftRepository.save(existingShift);

		// Immediately update staff status
		staffStatusService.updateStaffStatus(existingShift.getStaff());

		ShiftResponseWithMessageDto response = new ShiftResponseWithMessageDto();
		response.setMessage("Shift deleted successfully with ID: " + shiftId);
		response.setStatus(200);
		return response;
	}
}
