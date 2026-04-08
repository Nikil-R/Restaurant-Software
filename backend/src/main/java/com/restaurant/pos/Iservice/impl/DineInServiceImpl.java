package com.restaurant.pos.Iservice.impl;

import java.util.ArrayList;
import java.util.List;

import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.restaurant.pos.CustomException.DineInTableIsNotFoundException;
import com.restaurant.pos.Iservice.IDineInService;
import com.restaurant.pos.RequestDto.DineInRequestDto;
import com.restaurant.pos.ResponseDto.DineInResponseDto;
import com.restaurant.pos.ResponseDto.DineInResponseWithMessDto;
import com.restaurant.pos.ResponseDto.DineInResponseWithMessID_Dto;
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
		
		if (dineInTableEntity.getIs_active() == null) {
			dineInTableEntity.setIs_active(true);
		}
		
		DineInrepo.save(dineInTableEntity);
//		return modelmapper.map(dineInTableEntity, DineInResponseWithMessDto.class);
	
		DineInResponseWithMessDto dineInResponseWithMessDto = new DineInResponseWithMessDto();
		dineInResponseWithMessDto.setMessage("Successfully DineIn_Table is created");
		dineInResponseWithMessDto.setStatus(200);
		return dineInResponseWithMessDto;
	
	}

	@Override
	public List<DineInResponseWithMessID_Dto> findDineInTableAll() {

		List<DineInResponseWithMessID_Dto> dineInResponseWithMessIDDtosList = new ArrayList<DineInResponseWithMessID_Dto>();

		List<DineIn> dineInLis = DineInrepo.findAll();
		for (DineIn c : dineInLis) {
			DineInResponseWithMessID_Dto dineInResponseWithMessID_Dto = new DineInResponseWithMessID_Dto();
			dineInResponseWithMessID_Dto.setTableID(c.getDineIn_Id());
			dineInResponseWithMessID_Dto.setMessage("Successfully DineIn_Table details are fetched");
			
			dineInResponseWithMessIDDtosList.add(dineInResponseWithMessID_Dto);
		}
		
		return dineInResponseWithMessIDDtosList;
	}

	@Override
	public DineInResponseDto findDineInTableById(Integer id) {

		DineIn dineInEntity = DineInrepo.findById(id)
				.orElseThrow(() -> new DineInTableIsNotFoundException("DINEIn_Table not found with id :" + id));
		return modelmapper.map(dineInEntity, DineInResponseDto.class);
	}

	@Override
	public DineInResponseWithMessDto deleteDineInTableById(Integer id) {
		DineInrepo.findById(id)
				.orElseThrow(() -> new DineInTableIsNotFoundException("DINEIn_Table not found with id :" + id));
		DineInrepo.deleteById(id);
		
		DineInResponseWithMessDto response = new DineInResponseWithMessDto();
		response.setMessage("Successfully DINEIn_Table Deleted with id : " + id);
		response.setStatus(200);
		return response;

	}

	@Override
	public DineInResponseWithMessDto updateDineInTableByID(Integer id, DineInRequestDto dineInReq) {

		DineIn dineInEntity = DineInrepo.findById(id)
				.orElseThrow(() -> new DineInTableIsNotFoundException("DINEIn_Table not found with id :" + id));

		if (dineInReq.getName() != null) {
			dineInEntity.setName(dineInReq.getName());
		}
		if (dineInReq.getIs_active() != null) {
			dineInEntity.setIs_active(dineInReq.getIs_active());
		}

		DineInrepo.save(dineInEntity);

		DineInResponseWithMessDto response = new DineInResponseWithMessDto();
		response.setMessage("Successfully DINEIn_Table Updated With id : " + id);
		response.setStatus(200);
		return response;
	}


}
