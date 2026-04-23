package com.restaurant.pos.Iservice;

import java.util.List;

import com.restaurant.pos.RequestDto.SignupRequestDto;
import com.restaurant.pos.ResponseDto.SignupResponseDto;
import com.restaurant.pos.entity.SignUpUser;

public interface ISignUpUserService {		
	
	SignupResponseDto registerSignUpUser(SignupRequestDto signupRequestDto);
	
	List<SignupResponseDto> getAllSignUpUsers();
	
	SignupResponseDto signUpUserGetByID(Integer id);
	
	SignupResponseDto UpdSignUpUserById(Integer id, SignupRequestDto signupRequestDto);

	String deleteSignUpUserById(Integer id);
	
	Boolean existsByEmail(String email);

	void save(SignUpUser user);
}
