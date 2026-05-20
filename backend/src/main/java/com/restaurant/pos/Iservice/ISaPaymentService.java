package com.restaurant.pos.Iservice;

import com.restaurant.pos.RequestDto.SaPaymentRequestDto;
import com.restaurant.pos.ResponseDto.SaPaymentResponseWithMessDto;

public interface ISaPaymentService {
	
	public SaPaymentResponseWithMessDto processPaymentAndActivateSubscription(SaPaymentRequestDto reqDto);
}
