package com.restaurant.pos.Iservice;

import com.restaurant.pos.RequestDto.ShiftRequestDto;
import com.restaurant.pos.RequestDto.ShiftUpdateRequestDto;
import com.restaurant.pos.ResponseDto.ShiftListResponseDto;
import com.restaurant.pos.ResponseDto.ShiftMessageDto;
import com.restaurant.pos.ResponseDto.ShiftResponseWithMessageDto;
import com.restaurant.pos.ResponseDto.ShiftSingleResponseDto;

public interface IShiftService {

	// POST — create shift
	ShiftMessageDto createShift(ShiftRequestDto shiftRequestDto);

	// GET ALL — list all active shifts
	ShiftListResponseDto getAllShifts();

	// GET BY ID — get a single shift by ID
	ShiftSingleResponseDto getShiftById(Integer shiftId);

	// PUT — update shift by ID
	ShiftResponseWithMessageDto updateShift(Integer shiftId, ShiftUpdateRequestDto shiftUpdateRequestDto);

	// DELETE — delete shift
	ShiftResponseWithMessageDto deleteShift(Integer shiftId);
}
