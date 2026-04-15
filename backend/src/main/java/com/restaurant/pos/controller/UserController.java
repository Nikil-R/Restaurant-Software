package com.restaurant.pos.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.restaurant.pos.Iservice.impl.SignUpUserService;
import com.restaurant.pos.RequestDto.SignupRequestDto;
import com.restaurant.pos.ResponseDto.SignupResponseDto;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/user")
public class UserController {

	private final SignUpUserService signUpUserservice;

	@Autowired
	public UserController(SignUpUserService signUpUserservice) {
		this.signUpUserservice = signUpUserservice;
	}

	// ✅ 1. GET ALL USERS
	@GetMapping("/all")
	public ResponseEntity<List<SignupResponseDto>> getAllUsers() {
		return new ResponseEntity<List<SignupResponseDto>>(signUpUserservice.getAllSignUpUsers(), HttpStatus.OK);
	}

	// ✅ 2. GET USER BY ID
	@GetMapping("/{id}")
	public ResponseEntity<SignupResponseDto> getUserByID(@PathVariable Integer id) {
		return new ResponseEntity<SignupResponseDto>(signUpUserservice.signUpUserGetByID(id), HttpStatus.OK);
	}

	// ✅ 3. UPDATE USER BY ID
	@PutMapping("/update/{id}")
	public ResponseEntity<SignupResponseDto> updateUserByID(@PathVariable Integer id,
			@Valid @RequestBody SignupRequestDto signupRequestDto) {
		return new ResponseEntity<SignupResponseDto>(signUpUserservice.UpdSignUpUserById(id, signupRequestDto),
				HttpStatus.OK);
	}

	// ✅ 4. DELETE USER BY ID
	@DeleteMapping("/delete/{id}")
	public ResponseEntity<String> deleteUserByID(@PathVariable Integer id) {
		return new ResponseEntity<String>(signUpUserservice.deleteSignUpUserById(id), HttpStatus.OK);
	}

}