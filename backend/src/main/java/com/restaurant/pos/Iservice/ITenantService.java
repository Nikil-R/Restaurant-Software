package com.restaurant.pos.Iservice;

import com.restaurant.pos.RequestDto.TenantRequestDto;
import com.restaurant.pos.ResponseDto.TenantListResponseDto;
import com.restaurant.pos.ResponseDto.TenantResponseDto;
import com.restaurant.pos.ResponseDto.TenantResponsewthMessDto;

public interface ITenantService {
	TenantResponsewthMessDto createTenant(TenantRequestDto reqDto);
	TenantListResponseDto getAllTenants();
	TenantResponseDto getTenantById(Integer tenantId);
	TenantResponsewthMessDto updateTenant(Integer tenantId, TenantRequestDto reqDto);
	TenantResponsewthMessDto deleteTenant(Integer tenantId);
}
