package com.restaurant.pos.Iservice;

import com.restaurant.pos.RequestDto.DineInRequestDto;
import com.restaurant.pos.ResponseDto.DineInResponseDto;
import com.restaurant.pos.ResponseDto.DineInResponseWithMessDto;
import com.restaurant.pos.ResponseDto.DineInListResponseDto;

public interface IDineInService {

	DineInResponseWithMessDto registerDineInTable(DineInRequestDto dineInReq); //postReq

	DineInListResponseDto findDineInTableAll();

	DineInResponseDto findDineInTableById(Integer id);

	DineInResponseWithMessDto updateDineInTableByID(Integer id, DineInRequestDto dineInReq);
	
	DineInResponseWithMessDto deleteDineInTableById(Integer id);
	
	DineInResponseWithMessDto updateDineInTableName(Integer id, String TableName);

}
