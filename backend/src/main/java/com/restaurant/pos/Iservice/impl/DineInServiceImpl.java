package com.restaurant.pos.Iservice.impl;

import java.util.ArrayList;
import java.util.List;

import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.restaurant.pos.CustomException.DineInTableIsNotFoundException;
import com.restaurant.pos.Iservice.IDineInService;
import com.restaurant.pos.RequestDto.DineInRequestDto;
import com.restaurant.pos.RequestDto.DineInUpdateRequestDto;
import com.restaurant.pos.ResponseDto.DineInDetailsDto;
import com.restaurant.pos.ResponseDto.DineInListResponseDto;
import com.restaurant.pos.ResponseDto.DineInResponseDto;
import com.restaurant.pos.ResponseDto.DineInResponseWithMessDto;
import com.restaurant.pos.entity.DineIn;
import com.restaurant.pos.repository.DineIn_Repository;

@Service
public class DineInServiceImpl implements IDineInService {

	private DineIn_Repository DineInrepo;
	private ModelMapper modelmapper;

	@Autowired
	public DineInServiceImpl(DineIn_Repository dineInrepo, ModelMapper modelmapper) {
		this.DineInrepo = dineInrepo;
		this.modelmapper = modelmapper;
	}

	@Override
	public DineInResponseWithMessDto registerDineInTable(DineInRequestDto dineInReq) {
		
		DineIn dineInTableEntity = modelmapper.map(dineInReq, DineIn.class);
		
		if (dineInTableEntity.getIsActive() == null) {
			dineInTableEntity.setIsActive(true);
		}
		
		DineInrepo.save(dineInTableEntity);
		DineInResponseWithMessDto dineInResponseWithMessDto = new DineInResponseWithMessDto();
		dineInResponseWithMessDto.setMessage("Successfully DineIn_Table is created");
		dineInResponseWithMessDto.setStatus(200);
		return dineInResponseWithMessDto;
	
	}

	@Override
	public DineInListResponseDto findDineInTableAll() {

		List<DineInDetailsDto> detailsList = new ArrayList<>();

		List<DineIn> dineInLis = DineInrepo.findByIsActiveTrue();
		for (DineIn c : dineInLis) {
			detailsList.add(new DineInDetailsDto(c.getDineIn_Id(), c.getName(), c.getIsOccupied()));
		}
		
		DineInListResponseDto response = new DineInListResponseDto();
		response.setMessage("Successfully DineIn_Table details are fetched");
		response.setStatus(200);
		response.setDetails(detailsList);
		return response;
	}

	@Override
	public DineInResponseDto findDineInTableById(Integer id) {

		DineIn dineInEntity = DineInrepo.findById(id)
				.orElseThrow(() -> new DineInTableIsNotFoundException("DINEIn_Table not found with id :" + id));
		return modelmapper.map(dineInEntity, DineInResponseDto.class);
	}

	@Override// Here when you delete Dine_inTable with ID
	public DineInResponseWithMessDto deleteDineInTableById(Integer id) {
		DineIn dineInEntity = DineInrepo.findById(id)
				.orElseThrow(() -> new DineInTableIsNotFoundException("DINEIn_Table not found with id :" + id));
		
		dineInEntity.setIsActive(false);// Its Soft deletes not from DB
		DineInrepo.save(dineInEntity);// its sets as INACTIVE
		
		DineInResponseWithMessDto response = new DineInResponseWithMessDto();
		response.setMessage("Successfully DINEIn_Table Deleted with id : " + id);
		response.setStatus(200);
		return response;

	}

	@Override
	public DineInResponseWithMessDto updateDineInTableByID(Integer id, DineInUpdateRequestDto dineInReq) {

		DineIn dineInEntity = DineInrepo.findById(id)
				.orElseThrow(() -> new DineInTableIsNotFoundException("DINEIn_Table not found with id :" + id));

		if (dineInReq.getName() != null) {
			dineInEntity.setName(dineInReq.getName());
		}
		if (dineInReq.getIs_active() != null) {
			if (dineInReq.getIs_active() && Boolean.TRUE.equals(dineInEntity.getIsActive())) {
				DineInResponseWithMessDto response = new DineInResponseWithMessDto();
				response.setMessage("Table ID " + id + " is already is Active.");
				response.setStatus(400);
				return response;
			}
			dineInEntity.setIsActive(dineInReq.getIs_active());
		}

		DineInrepo.save(dineInEntity);

		DineInResponseWithMessDto response = new DineInResponseWithMessDto();
		response.setMessage("Successfully DINEIn_Table Updated With id : " + id);
		response.setStatus(200);
		return response;
	}

	@Override
	public DineInResponseWithMessDto updateDineInTableName(Integer id, String TableName) {
		DineIn dineInEntity = DineInrepo.findById(id)
			.orElseThrow(() -> new DineInTableIsNotFoundException("DINEIn_Table not found with id :" + id));
		dineInEntity.setName(TableName);
		DineInrepo.save(dineInEntity);
		
		DineInResponseWithMessDto MessDto = modelmapper.map(dineInEntity, DineInResponseWithMessDto.class);
		MessDto.setMessage("DINEIn_TableName is Updated to:  "+TableName);
		MessDto.setStatus(200);
		return MessDto;
	}


}
