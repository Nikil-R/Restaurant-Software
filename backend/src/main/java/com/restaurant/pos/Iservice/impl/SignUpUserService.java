package com.restaurant.pos.Iservice.impl;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.restaurant.pos.Iservice.ISignUpUserService;
import com.restaurant.pos.RequestDto.SignupRequestDto;
import com.restaurant.pos.ResponseDto.SignupResponseDto;
import com.restaurant.pos.entity.SignUpUser;
import com.restaurant.pos.repository.SignUpUserRepository;

@Service
public class SignUpUserService implements ISignUpUserService {

	private final ModelMapper modelMapper;
	private SignUpUserRepository userRepo;

	@Autowired
	public SignUpUserService(ModelMapper modelMapper, SignUpUserRepository userRepo) {
		super();
		this.modelMapper = modelMapper;
		this.userRepo = userRepo;
	}

	@Override
	public SignupResponseDto registerSignUpUser(SignupRequestDto signupRequestDto) {
		SignUpUser signUpUser = userRepo.save(modelMapper.map(signupRequestDto, SignUpUser.class));
		return modelMapper.map(signUpUser, SignupResponseDto.class);
	}

	@Override
	public List<SignupResponseDto> getAllSignUpUsers() {
		List<SignUpUser> SignUpUser = userRepo.findAll();

		List<SignupResponseDto> dtos = new ArrayList<SignupResponseDto>();

		for (SignUpUser signUpUser2 : SignUpUser) {
			SignupResponseDto ddd = modelMapper.map(signUpUser2, SignupResponseDto.class);
			dtos.add(ddd);
		}
		return dtos;
	}

	@Override
	public SignupResponseDto signUpUserGetByID(Integer id) {
		Optional<SignUpUser> optionalSignUpUser = userRepo.findById(id);
		return modelMapper.map(optionalSignUpUser.get(), SignupResponseDto.class);
	}

	@Override
	public SignupResponseDto UpdSignUpUserById(Integer id, SignupRequestDto signupRequestDto) {
		Optional<SignUpUser> optionalSignUpUser = userRepo.findById(id);
		SignUpUser signUpUser = optionalSignUpUser.get();
		signUpUser.setEmail(signupRequestDto.getEmail());
		signUpUser.setName(signupRequestDto.getName());
		signUpUser.setPassword(signupRequestDto.getPassword());
		signUpUser.setPhone(signupRequestDto.getPhone());
		signUpUser.setRole(signupRequestDto.getRole());
		userRepo.save(signUpUser);
		return modelMapper.map(signUpUser, SignupResponseDto.class);
	}

	@Override
	public String deleteSignUpUserById(Integer id) {
		Optional<SignUpUser> signUpuser = userRepo.findById(id);
		if (signUpuser.isPresent()) {
			userRepo.deleteById(id);
			return "SignUpUser is deleted Succesfully with ID: " + id;
		}
		return "SignUpUser not present with ID: " + id;
	}
	@Override
	public Boolean existsByEmail(String email) {
		return userRepo.existsByEmail(email);
	}

	@Override
	public void save(SignUpUser user) {
		userRepo.save(user);
	}

}
