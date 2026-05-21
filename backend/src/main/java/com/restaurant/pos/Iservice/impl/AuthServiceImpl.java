package com.restaurant.pos.Iservice.impl;

import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.DayOfWeek;
import java.util.List;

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
import com.restaurant.pos.entity.Staff;
import com.restaurant.pos.entity.Shift;
import com.restaurant.pos.repository.SignUpUserRepository;
import com.restaurant.pos.repository.StaffRepository;
import com.restaurant.pos.security.JwtUtils;
import com.restaurant.pos.security.UserDetailsImpl;
import com.restaurant.pos.CustomException.InvalidLoginException;
import com.restaurant.pos.CustomException.InvalidOldPasswordException;
import com.restaurant.pos.CustomException.EmailAlreadyExistsException;
import com.restaurant.pos.CustomException.UnauthorizedSuperAdminAccessException;
import com.restaurant.pos.RequestDto.ChangePasswordRequestDto;
import java.util.Optional;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.transaction.Transactional;

@Service
public class AuthServiceImpl implements AuthService {

	private final AuthenticationManager authenticationManager;
	private final ISignUpUserService iSignUpUserService;
	private final PasswordEncoder encoder;
	private final JwtUtils jwtUtils;
	private final ITokenService tokenService;
	private final SignUpUserRepository userRepo;
	private final StaffRepository staffRepo;

	@Value("${jwt.expiration}")
	private long jwtExpirationMs;

	@Autowired
	private HttpServletRequest request;

	@Autowired
	public AuthServiceImpl(AuthenticationManager authenticationManager, ISignUpUserService iSignUpUserService,
			PasswordEncoder encoder, JwtUtils jwtUtils, ITokenService tokenService, SignUpUserRepository userRepo,
			StaffRepository staffRepo) {
		this.authenticationManager = authenticationManager;
		this.iSignUpUserService = iSignUpUserService;
		this.encoder = encoder;
		this.jwtUtils = jwtUtils;
		this.tokenService = tokenService;
		this.userRepo = userRepo;
		this.staffRepo = staffRepo;
	}

	@Transactional
	@Override
	public JwtResponse authenticateUser(LoginRequest loginRequest) {
		String identifier = loginRequest.getIdentifier();

		boolean userExists = userRepo.findByEmailOrPhone(identifier).isPresent();
		boolean staffExists = staffRepo.findByEmailOrPhoneNumber(identifier, identifier).isPresent();

		if (!userExists && !staffExists) {
			if (identifier != null && identifier.contains("@")) {
				throw new EmailAlreadyExistsException("Error: Email is incorrect or not registered.");
			} else {
				throw new com.restaurant.pos.CustomException.PhoneWrongException(
						"Error: Phone number is incorrect or not registered.");
			}
		}

		Authentication authentication = authenticationManager.authenticate(
				new UsernamePasswordAuthenticationToken(loginRequest.getIdentifier(), loginRequest.getPassword()));

		SecurityContextHolder.getContext().setAuthentication(authentication);

		UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();

		String jwt = jwtUtils.generateJwtToken(authentication);

		Token token = new Token();
		token.setAccessToken(jwt);

		String name = userDetails.getName();
		String roleName = userDetails.getAuthorities().iterator().next().getAuthority().replace("ROLE_", "");
		String avatarUrl = null;

		if ("STAFF".equals(userDetails.getUserType())) {
			Staff staff = staffRepo.findById(userDetails.getId())
					.orElseThrow(() -> new RuntimeException("Error: Staff not found."));
			
			// expert shift restriction check
			if (!isShiftActive(staff)) {
				throw new InvalidLoginException("Login Restricted: You are currently off-shift. Please login during your scheduled work hours.");
			}
			
			token.setStaff(staff);
			avatarUrl = staff.getAvatarUrl();
		} else {
			SignUpUser user = userRepo.findById(userDetails.getId())
					.orElseThrow(() -> new RuntimeException("Error: User not found."));
			token.setUser(user);
		}

		token.setIsActive(true);
		token.setIpAddress(getRemoteAddr(request));
		token.setCreatedAt(LocalDateTime.now());
		token.setExpiresAt(LocalDateTime.now().plusSeconds(jwtExpirationMs / 1000));

		tokenService.saveToken(token);

		String initials = getInitials(name);
		return new JwtResponse(jwt, name, roleName, avatarUrl, initials);
	}

	@Transactional
	@Override
	public JwtResponse authenticateSuperAdmin(LoginRequest loginRequest) {
		String identifier = loginRequest.getIdentifier();

		// Check if the identifier belongs to a Staff member
		boolean staffExists = staffRepo.findByEmailOrPhoneNumber(identifier, identifier).isPresent();
		if (staffExists) {
			throw new UnauthorizedSuperAdminAccessException("You don't have access to the super admin side.");
		}

		// Check if the identifier belongs to a SignUpUser (Admin) and verify they are not a SuperAdmin
		Optional<SignUpUser> userOpt = userRepo.findByEmailOrPhone(identifier);
		if (userOpt.isPresent()) {
			SignUpUser user = userOpt.get();
			if (user.getRole() != Role.SUPER_ADMIN) {
				throw new UnauthorizedSuperAdminAccessException("You don't have access to the super admin side.");
			}
		}

		JwtResponse response = authenticateUser(loginRequest);
		if (!Role.SUPER_ADMIN.name().equals(response.getRole())) {
			throw new UnauthorizedSuperAdminAccessException("You don't have access to the super admin side.");
		}
		return response;
	}

	private boolean isShiftActive(Staff staff) {
		// Admin and SuperAdmin can login anytime
		if (staff.getRole() == Role.ADMIN || staff.getRole() == Role.SUPER_ADMIN) {
			return true;
		}

		LocalDateTime now = LocalDateTime.now();
		String currentDay = now.getDayOfWeek().name();
		LocalTime currentTime = now.toLocalTime();

		List<Shift> shifts = staff.getLisOfShift();
		if (shifts == null || shifts.isEmpty()) {
			return false; // No shifts assigned, cannot login
		}

		for (Shift shift : shifts) {
			if (shift.getIsActive() && shift.getShiftDay() != null) {
				if (shift.getShiftDay().equalsIgnoreCase(currentDay)) {
					LocalTime start = shift.getStartTime();
					LocalTime end = shift.getEndTime();
					
					if (start != null && end != null) {
						// Check if current time is within [start, end]
						if (!currentTime.isBefore(start) && !currentTime.isAfter(end)) {
							return true;
						}
					}
				}
			}
		}
		return false;
	}

	private String getInitials(String name) {
		if (name == null || name.isEmpty())
			return "";
		name = name.trim();
		if (name.length() == 1)
			return name.toUpperCase();
		return (name.substring(0, 1) + name.substring(name.length() - 1)).toUpperCase();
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
			throw new EmailAlreadyExistsException("Error: Email is already in use!");
		}

		// Create new user's account
		SignUpUser user = new SignUpUser();
		user.setName(signUpRequest.getName());
		user.setEmail(signUpRequest.getEmail());
		user.setPhone(signUpRequest.getPhone());
		user.setPassword(encoder.encode(signUpRequest.getPassword()));
		user.setRole(Role.ADMIN);

		iSignUpUserService.save(user);

		return new MessageResponse(200, "Register succesfully");
	}

	@Override
	public MessageResponse registerSuperAdmin(SignupRequestDto signUpRequest) {
		if (iSignUpUserService.existsByEmail(signUpRequest.getEmail())) {
			throw new EmailAlreadyExistsException("Error: Email is already in use!");
		}

		// Create new user's account with SuperAdmin role
		SignUpUser user = new SignUpUser();
		user.setName(signUpRequest.getName());
		user.setEmail(signUpRequest.getEmail());
		user.setPhone(signUpRequest.getPhone());
		user.setPassword(encoder.encode(signUpRequest.getPassword()));
		user.setRole(Role.SUPER_ADMIN);

		iSignUpUserService.save(user);

		return new MessageResponse(200, "Register succesfully");
	}

	public MessageResponse changePassword(ChangePasswordRequestDto request) {
		Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
		if (authentication == null || !(authentication.getPrincipal() instanceof UserDetailsImpl)) {
			throw new InvalidLoginException("Error: Unauthorized. Please log in with a valid token.");
		}
		UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();

		if (!encoder.matches(request.getOldPassword(), userDetails.getPassword())) {
			throw new InvalidOldPasswordException("Error: Invalid old password.");
		}

		String encodedNewPassword = encoder.encode(request.getNewPassword());

		if ("STAFF".equals(userDetails.getUserType())) {
			Staff staff = staffRepo.findById(userDetails.getId())
					.orElseThrow(() -> new RuntimeException("Error: Staff not found."));
			staff.setPassword(encodedNewPassword);
			staffRepo.save(staff);
		} else {
			SignUpUser user = userRepo.findById(userDetails.getId())
					.orElseThrow(() -> new RuntimeException("Error: User not found."));
			user.setPassword(encodedNewPassword);
			userRepo.save(user);
		}

		return new MessageResponse(200, "Password changed successfully.");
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
