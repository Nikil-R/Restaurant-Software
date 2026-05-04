package com.restaurant.pos.security;

import com.restaurant.pos.entity.SignUpUser;
import com.restaurant.pos.entity.Staff;
import java.util.Optional;
import com.restaurant.pos.repository.SignUpUserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import org.springframework.context.annotation.Primary;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
@Primary
public class UserDetailsServiceImpl implements UserDetailsService {
	private static final Logger logger = LoggerFactory.getLogger(UserDetailsServiceImpl.class);

	private final SignUpUserRepository userRepository;
	private final com.restaurant.pos.repository.StaffRepository staffRepository;

	@Autowired
	public UserDetailsServiceImpl(SignUpUserRepository userRepository, com.restaurant.pos.repository.StaffRepository staffRepository) {
		this.userRepository = userRepository;
		this.staffRepository = staffRepository;
	}

	@Override
	public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
		Optional<SignUpUser> userOpt = userRepository.findByEmailOrPhone(username);
		if (userOpt.isPresent()) {
			logger.info("Loading User from DB: {}", username);
			return UserDetailsImpl.build(userOpt.get());
		}

		Optional<Staff> staffOpt = staffRepository.findByEmailOrPhoneNumber(username, username);
		if (staffOpt.isPresent()) {
			logger.info("Loading Staff from DB: {}", username);
			return UserDetailsImpl.build(staffOpt.get());
		}

		throw new UsernameNotFoundException("Admin or Staff not found with email or phone: " + username);
	}
}
