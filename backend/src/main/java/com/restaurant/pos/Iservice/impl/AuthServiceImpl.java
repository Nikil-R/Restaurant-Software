package com.restaurant.pos.Iservice.impl;

import java.time.LocalDateTime;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.restaurant.pos.Enum.Role;
import com.restaurant.pos.Iservice.AuthService;
import com.restaurant.pos.Iservice.ISignUpUserService;
import com.restaurant.pos.Iservice.ITokenService;
import com.restaurant.pos.RequestDto.JwtResponse;
import com.restaurant.pos.RequestDto.LoginRequest;
import com.restaurant.pos.RequestDto.MessageResponse;
import com.restaurant.pos.RequestDto.SignupRequestDto;
import com.restaurant.pos.entity.SignUpUser;
import com.restaurant.pos.entity.Token;
import com.restaurant.pos.repository.SignUpUserRepository;
import com.restaurant.pos.security.JwtUtils;
import com.restaurant.pos.security.UserDetailsImpl;

import jakarta.servlet.http.HttpServletRequest;

@Service
public class AuthServiceImpl implements AuthService {

	private final AuthenticationManager authenticationManager;
	private final ISignUpUserService iSignUpUserService;
	private final PasswordEncoder encoder;
	private final JwtUtils jwtUtils;
	private final ITokenService tokenService;
	private final SignUpUserRepository userRepo;

	@Value("${jwt.expiration}")
	private long jwtExpirationMs;

	@Autowired
	private HttpServletRequest request;

	@Autowired
	public AuthServiceImpl(AuthenticationManager authenticationManager, ISignUpUserService iSignUpUserService,
			PasswordEncoder encoder, JwtUtils jwtUtils, ITokenService tokenService, SignUpUserRepository userRepo) {
		this.authenticationManager = authenticationManager;
		this.iSignUpUserService = iSignUpUserService;
		this.encoder = encoder;
		this.jwtUtils = jwtUtils;
		this.tokenService = tokenService;
		this.userRepo = userRepo;
	}

	@Override
	public JwtResponse authenticateUser(LoginRequest loginRequest) {

		Authentication authentication = authenticationManager.authenticate(
				new UsernamePasswordAuthenticationToken(loginRequest.getIdentifier(), loginRequest.getPassword()));

		SecurityContextHolder.getContext().setAuthentication(authentication);

		String jwt = jwtUtils.generateJwtToken(authentication);
		UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();

		// Create and store token in database
		SignUpUser user = userRepo.findById(userDetails.getId())
				.orElseThrow(() -> new RuntimeException("Error: User not found."));

		Token token = new Token();
		token.setAccessToken(jwt);
		token.setUser(user);
		token.setIsActive(true);
		token.setIpAddress(getRemoteAddr(request));
		token.setCreatedAt(LocalDateTime.now());
		token.setExpiresAt(LocalDateTime.now().plusSeconds(jwtExpirationMs / 1000));

		tokenService.saveToken(token);
		
		return new JwtResponse(jwt);
	}

	@Override
	public MessageResponse logoutUser(HttpServletRequest request) {
		String headerAuth = request.getHeader("Authorization");
		if (headerAuth != null && headerAuth.startsWith("Bearer ")) {
			String jwt = headerAuth.substring(7);
			tokenService.findByAccessToken(jwt).ifPresent(token -> {
				token.setIsActive(false);
				tokenService.saveToken(token);
			});
		}
		SecurityContextHolder.clearContext();
		return new MessageResponse(200, "Logout successful");
	}

	@Override
	public MessageResponse registerUser(SignupRequestDto signUpRequest) {
		if (iSignUpUserService.existsByEmail(signUpRequest.getEmail())) {
			throw new RuntimeException("Error: Email is already in use!");
		}

		// Create new user's account
		SignUpUser user = new SignUpUser();
		user.setName(signUpRequest.getName());
		user.setEmail(signUpRequest.getEmail());
		user.setPhone(signUpRequest.getPhone());
		user.setPassword(encoder.encode(signUpRequest.getPassword()));
		user.setRole(Role.ADMIN);

		iSignUpUserService.save(user);

		return new MessageResponse(200, "register succesfuly");
	}

	private String getRemoteAddr(HttpServletRequest request) {
		String ip = request.getHeader("X-FORWARDED-FOR");
		if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
			ip = request.getHeader("Proxy-Client-IP");
		}
		if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
			ip = request.getHeader("WL-Proxy-Client-IP");
		}
		if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
			ip = request.getRemoteAddr();
		}
		
		// If multiple IPs are present (comma-separated), take the first one
		if (ip != null && ip.contains(",")) {
			ip = ip.split(",")[0].trim();
		}
		
		if ("0:0:0:0:0:0:0:1".equals(ip)) {
			ip = "127.0.0.1";
		}
		
		return ip;
	}

}
