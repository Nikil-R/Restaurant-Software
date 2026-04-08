package com.restaurant.pos.Iservice;

import java.util.List;

import com.restaurant.pos.RequestDto.DineInRequestDto;
import com.restaurant.pos.ResponseDto.DineInResponseDto;
import com.restaurant.pos.ResponseDto.DineInResponseWithMessDto;
import com.restaurant.pos.ResponseDto.DineInResponseWithMessID_Dto;

public interface IDineInService {

	DineInResponseWithMessDto registerDineInTable(DineInRequestDto dineInReq); //postReq

	List<DineInResponseWithMessID_Dto> findDineInTableAll();

	DineInResponseDto findDineInTableById(Integer id);

	DineInResponseWithMessDto updateDineInTableByID(Integer id, DineInRequestDto dineInReq);
	
	DineInResponseWithMessDto deleteDineInTableById(Integer id);

}
