package com.restaurant.pos.security;

import com.restaurant.pos.entity.SignUpUser;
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

	@Autowired
	public UserDetailsServiceImpl(SignUpUserRepository userRepository) {
		this.userRepository = userRepository;
	}

	@Override
	public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
		SignUpUser user = userRepository.findByEmailOrPhone(username).orElseThrow(
				() -> new UsernameNotFoundException("User not found with email or phone: " + username));
		
		logger.info("Loading User from DB: {}", username);
		UserDetailsImpl userDetails = UserDetailsImpl.build(user);
		logger.info("Returning UserDetailsImpl for: {}", userDetails.getUsername());
		return userDetails;
	}
}
