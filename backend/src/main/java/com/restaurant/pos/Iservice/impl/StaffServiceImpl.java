//package com.restaurant.pos.Iservice.impl;
//
//import java.time.DayOfWeek;
//import java.time.LocalDate;
//import java.time.LocalTime;
//import java.time.ZoneId;
//import java.util.ArrayList;
//import java.util.List;
//
//import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.stereotype.Service;
//import org.springframework.web.multipart.MultipartFile;
//import org.springframework.security.crypto.password.PasswordEncoder;
//
//import com.fasterxml.jackson.core.type.TypeReference;
//import com.fasterxml.jackson.databind.ObjectMapper;
//import com.restaurant.pos.CustomException.StaffAlreadyExistsException;
//import com.restaurant.pos.CustomException.StaffPhoneNumberAlreadyExistsException;
//import com.restaurant.pos.CustomException.PhoneWrongException;
//import com.restaurant.pos.CustomException.StaffNotFoundException;
//import com.restaurant.pos.Enum.StaffStatus;
//import com.restaurant.pos.Iservice.IStaffService;
//import com.restaurant.pos.RequestDto.ShiftRequestDto;
//import com.restaurant.pos.RequestDto.StaffRequestDto;
//import com.restaurant.pos.RequestDto.StaffUpdateRequestDto;
//import com.restaurant.pos.ResponseDto.StaffDetailsDto;
//import com.restaurant.pos.ResponseDto.StaffListResponseDto;
//import com.restaurant.pos.ResponseDto.StaffResponseWithMessageDto;
//import com.restaurant.pos.ResponseDto.StaffSingleResponseDto;
//import com.restaurant.pos.entity.Shift;
//import com.restaurant.pos.entity.Staff;
//import com.restaurant.pos.repository.StaffRepository;
//
//@Service
//public class StaffServiceImpl implements IStaffService {
//
//	private final StaffRepository staffRepository;
//	private final S3Service s3Service;
//	private final ObjectMapper objectMapper;
//	private final com.restaurant.pos.Iservice.IStaffStatusService staffStatusService;
//	private final PasswordEncoder passwordEncoder;
//
//	@Autowired
//	public StaffServiceImpl(StaffRepository staffRepository, S3Service s3Service, ObjectMapper objectMapper,
//			com.restaurant.pos.Iservice.IStaffStatusService staffStatusService, PasswordEncoder passwordEncoder) {
//		this.staffRepository = staffRepository;
//		this.s3Service = s3Service;
//		this.objectMapper = objectMapper;
//		this.staffStatusService = staffStatusService;
//		this.passwordEncoder = passwordEncoder;
//	}
//
//	// ─── POST — Create Staff (with optional profile image) ────────────
//	@Override
//	public StaffResponseWithMessageDto createStaff(StaffRequestDto staffRequestDto) {
//
//		// Check if email already exists
//		if (staffRepository.existsByEmail(staffRequestDto.getEmail())) {
//			throw new StaffAlreadyExistsException(
//					"Staff with email '" + staffRequestDto.getEmail() + "' already exists!");
//		}
//
//		// Phone number validation
//		if (staffRequestDto.getPhoneNumber() == null || !staffRequestDto.getPhoneNumber().matches("^\\d{10}$")) {
//			throw new PhoneWrongException("Phone number must be exactly 10 digits");
//		}
//
//		// Check if phone number already exists
//		if (staffRequestDto.getPhoneNumber() != null
//				&& staffRepository.existsByPhoneNumber(staffRequestDto.getPhoneNumber())) {
//			throw new StaffPhoneNumberAlreadyExistsException(
//					"This phone number already exists. Please add another phone number.");
//		}
//
//		Staff staff = new Staff();
//		staff.setName(staffRequestDto.getName());
//		staff.setEmail(staffRequestDto.getEmail());
//		staff.setPhoneNumber(staffRequestDto.getPhoneNumber());
//		staff.setRole(staffRequestDto.getRole());
//		// Automatically defaults to OFF_SHIFT. The continuous scheduler will
//		// switch it to ON_SHIFT if they are currently working!
//		staff.setStatus(StaffStatus.OFF_SHIFT);
//		staff.setIsActive(true);
//		// Password handling: Use provided password if present, otherwise auto-generate
//		String passwordToEncode;
//		if (staffRequestDto.getPassword() != null && !staffRequestDto.getPassword().trim().isEmpty()) {
//			passwordToEncode = staffRequestDto.getPassword();
//		} else {
//			String namePart = staffRequestDto.getName().length() >= 5 ? staffRequestDto.getName().substring(0, 5)
//					: staffRequestDto.getName();
//			String phonePart = staffRequestDto.getPhoneNumber().length() >= 4
//					? staffRequestDto.getPhoneNumber().substring(staffRequestDto.getPhoneNumber().length() - 4)
//					: staffRequestDto.getPhoneNumber();
//			passwordToEncode = namePart + phonePart;
//			System.out.println(passwordToEncode);
//		}
//		staff.setPassword(passwordEncoder.encode(passwordToEncode));
//
//		// If image file is provided, upload to S3 and store URL in DB
//		if (staffRequestDto.getFile() != null && !staffRequestDto.getFile().isEmpty()) {
//			String imageUrl = s3Service.uploadFile(staffRequestDto.getFile(), "staff-avatars");
//			staff.setAvatarUrl(imageUrl);
//		}
//
//		// Handle shifts
//		if (staffRequestDto.getShifts() != null && !staffRequestDto.getShifts().trim().isEmpty()) {
//			try {
//				List<ShiftRequestDto> shiftList = objectMapper.readValue(staffRequestDto.getShifts(),
//						new TypeReference<List<ShiftRequestDto>>() {
//						});
//
//				List<Shift> staffShifts = new ArrayList<>();
//				for (ShiftRequestDto shiftReq : shiftList) {
//					Shift shift = new Shift();
//					shift.setStaff(staff);
//					shift.setShiftDay(shiftReq.getShiftDay());
//					shift.setStartTime(shiftReq.getStartTime());
//					shift.setEndTime(shiftReq.getEndTime());
//					shift.setStaffName(staff.getName()); // Set staffName for DB visibility
//					shift.setIsActive(true);
//					staffShifts.add(shift);
//				}
//				staff.setLisOfShift(staffShifts);
//			} catch (Exception e) {
//				throw new RuntimeException("Failed to parse shift details: " + e.getMessage());
//			}
//		}
//
//		// Immediately calculate status based on initial shifts before first save
//		staffStatusService.calculateAndSetStatus(staff);
//
//		staffRepository.save(staff);
//
//		StaffResponseWithMessageDto response = new StaffResponseWithMessageDto();
//		response.setMessage("Staff created successfully");
//		response.setStatus(200);
//		return response;
//	}
//
//	// ─── GET ALL — List all active staff ───────────────────────────────
//	@Override
//	public StaffListResponseDto getAllStaff() {
//
//		List<Staff> staffEntities = staffRepository.findAllByIsActiveTrue();
//
//		List<StaffDetailsDto> staffDtoList = new ArrayList<>();
//		for (Staff staff : staffEntities) {
//			StaffDetailsDto dto = new StaffDetailsDto();
//			dto.setStaffId(staff.getStaffId());
//			dto.setName(staff.getName());
//			dto.setEmail(staff.getEmail());
//			dto.setPhoneNumber(staff.getPhoneNumber());
//			dto.setRole(staff.getRole());
//			dto.setStatus(staff.getStatus());
//			dto.setAvatarUrl(staff.getAvatarUrl());
//			dto.setIsActive(staff.getIsActive());
//			dto.setInitials(getInitials(staff.getName()));
//			staffDtoList.add(dto);
//		}
//
//		StaffListResponseDto response = new StaffListResponseDto();
//		response.setMessage("Staff list fetched successfully");
//		response.setStatus(200);
//		response.setStaffList(staffDtoList);
//		return response;
//	}
//
//	// ─── GET BY ID — Get single staff member ───────────────────────────
//	@Override
//	public StaffSingleResponseDto getStaffById(Integer staffId) {
//
//		Staff staff = staffRepository.findByStaffIdAndIsActiveTrue(staffId)
//				.orElseThrow(() -> new StaffNotFoundException("Staff not found with ID: " + staffId));
//
//		StaffSingleResponseDto response = new StaffSingleResponseDto();
//		response.setMessage("Staff fetched successfully");
//		response.setStatus(200);
//		response.setStaffId(staff.getStaffId());
//		response.setName(staff.getName());
//		response.setEmail(staff.getEmail());
//		response.setPhoneNumber(staff.getPhoneNumber());
//		response.setRole(staff.getRole());
//		response.setStaffStatus(staff.getStatus());
//		response.setAvatarUrl(staff.getAvatarUrl());
//		response.setIsActive(staff.getIsActive());
//		response.setInitials(getInitials(staff.getName()));
//
//		// Populate Shift Details
//		if (staff.getLisOfShift() != null) {
//			List<com.restaurant.pos.ResponseDto.ShiftDetailsDto> shiftDtoList = new ArrayList<>();
//			for (com.restaurant.pos.entity.Shift shift : staff.getLisOfShift()) {
//				if (Boolean.TRUE.equals(shift.getIsActive())) {
//					com.restaurant.pos.ResponseDto.ShiftDetailsDto shiftDto = new com.restaurant.pos.ResponseDto.ShiftDetailsDto();
//					shiftDto.setShiftId(shift.getShiftId());
//					shiftDto.setStaffName(staff.getName());
//					shiftDto.setShiftDay(shift.getShiftDay());
//					shiftDto.setStartTime(shift.getStartTime());
//					shiftDto.setEndTime(shift.getEndTime());
//					shiftDto.setIsActive(shift.getIsActive());
//					shiftDtoList.add(shiftDto);
//				}
//			}
//			response.setShifts(shiftDtoList);
//		}
//
//		return response;
//	}
//
//	// ─── PUT — Update Staff ────────────────────────────────────────────
//	@Override
//	public StaffResponseWithMessageDto updateStaff(Integer staffId, StaffUpdateRequestDto staffUpdateRequestDto) {
//
//		Staff existingStaff = staffRepository.findByStaffIdAndIsActiveTrue(staffId)
//				.orElseThrow(() -> new StaffNotFoundException("Staff not found with ID: " + staffId));
//
//		if (staffUpdateRequestDto.getName() != null)
//			existingStaff.setName(staffUpdateRequestDto.getName());
//
//		if (staffUpdateRequestDto.getEmail() != null
//				&& !staffUpdateRequestDto.getEmail().equals(existingStaff.getEmail())) {
//			if (staffRepository.existsByEmail(staffUpdateRequestDto.getEmail())) {
//				throw new StaffAlreadyExistsException(
//						"Staff with email '" + staffUpdateRequestDto.getEmail() + "' already exists!");
//			}
//			existingStaff.setEmail(staffUpdateRequestDto.getEmail());
//		}
//
//		if (staffUpdateRequestDto.getRole() != null)
//			existingStaff.setRole(staffUpdateRequestDto.getRole());
//
//		if (staffUpdateRequestDto.getStatus() != null)
//			existingStaff.setStatus(staffUpdateRequestDto.getStatus());
//
//		if (staffUpdateRequestDto.getPhoneNumber() != null
//				&& !staffUpdateRequestDto.getPhoneNumber().equals(existingStaff.getPhoneNumber())) {
//			if (!staffUpdateRequestDto.getPhoneNumber().matches("^\\d{10}$")) {
//				throw new PhoneWrongException("Phone number must be exactly 10 digits");
//			}
//			if (staffRepository.existsByPhoneNumber(staffUpdateRequestDto.getPhoneNumber())) {
//				throw new StaffPhoneNumberAlreadyExistsException(
//						"This phone number already exists. Please add another phone number.");
//			}
//			existingStaff.setPhoneNumber(staffUpdateRequestDto.getPhoneNumber());
//		}
//
//		if (staffUpdateRequestDto.getIsActive() != null) {
//			existingStaff.setIsActive(staffUpdateRequestDto.getIsActive());
//			if (Boolean.FALSE.equals(staffUpdateRequestDto.getIsActive())) {
//				existingStaff.setStatus(null);
//			} else if (Boolean.TRUE.equals(staffUpdateRequestDto.getIsActive()) && existingStaff.getStatus() == null) {
//				existingStaff.setStatus(StaffStatus.OFF_SHIFT);
//			}
//		}
//
//		// Handle shifts update if provided
//		if (staffUpdateRequestDto.getShifts() != null && !staffUpdateRequestDto.getShifts().trim().isEmpty()) {
//			try {
//				List<ShiftRequestDto> shiftList = objectMapper.readValue(staffUpdateRequestDto.getShifts(),
//						new TypeReference<List<ShiftRequestDto>>() {
//						});
//
//				// Clear existing shifts (or mark as inactive if preferred, but usually updates
//				// replace)
//				// For simplicity here, we replace the list. In a production app, we might sync
//				// them.
//				if (existingStaff.getLisOfShift() != null) {
//					existingStaff.getLisOfShift().clear();
//				} else {
//					existingStaff.setLisOfShift(new ArrayList<>());
//				}
//
//				for (ShiftRequestDto shiftReq : shiftList) {
//					Shift shift = new Shift();
//					shift.setStaff(existingStaff);
//					shift.setShiftDay(shiftReq.getShiftDay());
//					shift.setStartTime(shiftReq.getStartTime());
//					shift.setEndTime(shiftReq.getEndTime());
//					shift.setStaffName(existingStaff.getName()); // Set staffName for DB visibility
//					shift.setIsActive(true);
//					existingStaff.getLisOfShift().add(shift);
//				}
//			} catch (Exception e) {
//				throw new RuntimeException("Failed to parse updated shift details: " + e.getMessage());
//			}
//		}
//
//		staffRepository.save(existingStaff);
//
//		// Immediately recalculate status based on new shifts
//		staffStatusService.updateStaffStatus(existingStaff);
//
//		StaffResponseWithMessageDto response = new StaffResponseWithMessageDto();
//		response.setMessage("Staff updated successfully with ID: " + staffId);
//		response.setStatus(200);
//		return response;
//	}
//
//	// ─── DELETE — Soft Delete (set isActive = false) ───────────────────
//	@Override
//	public StaffResponseWithMessageDto deleteStaff(Integer staffId) {
//
//		Staff existingStaff = staffRepository.findByStaffIdAndIsActiveTrue(staffId)
//				.orElseThrow(() -> new StaffNotFoundException("Staff not found with ID: " + staffId));
//
//		// Soft delete — set isActive to false and clear status
//		existingStaff.setIsActive(false);
//		existingStaff.setStatus(null);
//		staffRepository.save(existingStaff);
//
//		StaffResponseWithMessageDto response = new StaffResponseWithMessageDto();
//		response.setMessage("Staff deleted successfully with ID: " + staffId);
//		response.setStatus(200);
//		return response;
//	}
//
//	// ─── PATCH — Update Profile Picture (S3 upload) ────────────────────
//	@Override
//	public StaffResponseWithMessageDto updateProfilePicture(Integer staffId, MultipartFile file) {
//
//		Staff existingStaff = staffRepository.findByStaffIdAndIsActiveTrue(staffId)
//				.orElseThrow(() -> new StaffNotFoundException("Staff not found with ID: " + staffId));
//
//		// Delete old image from S3 if it exists
//		if (existingStaff.getAvatarUrl() != null && !existingStaff.getAvatarUrl().isEmpty()) {
//			s3Service.deleteFile(existingStaff.getAvatarUrl());
//		}
//
//		// Upload new image to S3 bucket (stored in staff-avatars/ folder)
//		String imageUrl = s3Service.uploadFile(file, "staff-avatars");
//
//		// Save the new image URL in DB
//		existingStaff.setAvatarUrl(imageUrl);
//		staffRepository.save(existingStaff);
//
//		StaffResponseWithMessageDto response = new StaffResponseWithMessageDto();
//		response.setMessage("Profile picture updated successfully for Staff ID: " + staffId);
//		response.setStatus(200);
//		return response;
//
//	}
//
//	private String getInitials(String name) {
//		if (name == null || name.isEmpty())
//			return "";
//		name = name.trim();
//		if (name.length() == 1)
//			return name.toUpperCase();
//		return (name.substring(0, 1) + name.substring(name.length() - 1)).toUpperCase();
//	}
//	
//	@Override
//    public void calculateAndSetStatus(Staff staff) {
//        if (staff == null || !Boolean.TRUE.equals(staff.getIsActive())) {
//            return;
//        }
//
//        // Skip if they are explicitly marked as ON_LEAVE
//        if (StaffStatus.ON_LEAVE.equals(staff.getStatus())) {
//            return;
//        }
//
//        DayOfWeek currentDay = LocalDate.now(ZoneId.of("Asia/Kolkata")).getDayOfWeek();
//        String todayString = currentDay.name();
//        LocalTime currentTime = LocalTime.now(ZoneId.of("Asia/Kolkata"));
//
//        boolean isOnShift = false;
//
//        if (staff.getLisOfShift() != null) {
//            for (Shift shift : staff.getLisOfShift()) {
//                if (Boolean.TRUE.equals(shift.getIsActive())) {
//                    if (shift.getShiftDay() != null && shift.getShiftDay().equalsIgnoreCase(todayString)) {
//                        if (shift.getStartTime() != null && shift.getEndTime() != null) {
//                            // Check if current time is within shift time
//                            if (!currentTime.isBefore(shift.getStartTime()) && !currentTime.isAfter(shift.getEndTime().minusSeconds(1))) {
//                                isOnShift = true;
//                                break;
//                            }
//                        }
//                    }
//                }
//            }
//        }
//
//        StaffStatus newStatus = isOnShift ? StaffStatus.ON_SHIFT : StaffStatus.OFF_SHIFT;
//        staff.setStatus(newStatus);
//    }
//
//    @Override
//    public void updateStaffStatus(Staff staff) {
//        if (staff == null) return;
//        StaffStatus oldStatus = staff.getStatus();
//        calculateAndSetStatus(staff);
//        
//        if (!staff.getStatus().equals(oldStatus)) {
//            staffRepository.save(staff);
//        }
//    }
//	
//	
//}

package com.restaurant.pos.Iservice.impl;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.restaurant.pos.CustomException.StaffAlreadyExistsException;
import com.restaurant.pos.CustomException.StaffPhoneNumberAlreadyExistsException;
import com.restaurant.pos.CustomException.PhoneWrongException;
import com.restaurant.pos.CustomException.StaffNotFoundException;
import com.restaurant.pos.Enum.StaffStatus;
import com.restaurant.pos.Iservice.IStaffService;
import com.restaurant.pos.RequestDto.ShiftRequestDto;
import com.restaurant.pos.RequestDto.StaffRequestDto;
import com.restaurant.pos.RequestDto.StaffUpdateRequestDto;
import com.restaurant.pos.ResponseDto.StaffDetailsDto;
import com.restaurant.pos.ResponseDto.StaffListResponseDto;
import com.restaurant.pos.ResponseDto.StaffResponseWithMessageDto;
import com.restaurant.pos.ResponseDto.StaffSingleResponseDto;
import com.restaurant.pos.entity.Shift;
import com.restaurant.pos.entity.Staff;
import com.restaurant.pos.repository.StaffRepository;

@Service
public class StaffServiceImpl implements IStaffService {

	private final StaffRepository staffRepository;
	private final S3Service s3Service;
	private final ObjectMapper objectMapper;
	private final com.restaurant.pos.Iservice.IStaffStatusService staffStatusService;
	private final PasswordEncoder passwordEncoder;

	@Autowired
	public StaffServiceImpl(StaffRepository staffRepository, S3Service s3Service, ObjectMapper objectMapper,
			com.restaurant.pos.Iservice.IStaffStatusService staffStatusService, PasswordEncoder passwordEncoder) {
		this.staffRepository = staffRepository;
		this.s3Service = s3Service;
		this.objectMapper = objectMapper;
		this.staffStatusService = staffStatusService;
		this.passwordEncoder = passwordEncoder;
	}

	// ─── POST — Create Staff (with optional profile image) ────────────
	@Override
	public StaffResponseWithMessageDto createStaff(StaffRequestDto staffRequestDto) {

		// Check if email already exists
		if (staffRepository.existsByEmail(staffRequestDto.getEmail())) {
			throw new StaffAlreadyExistsException(
					"Staff with email '" + staffRequestDto.getEmail() + "' already exists!");
		}

		// Phone number validation
		if (staffRequestDto.getPhoneNumber() == null || !staffRequestDto.getPhoneNumber().matches("^\\d{10}$")) {
			throw new PhoneWrongException("Phone number must be exactly 10 digits");
		}

		// Check if phone number already exists
		if (staffRequestDto.getPhoneNumber() != null
				&& staffRepository.existsByPhoneNumber(staffRequestDto.getPhoneNumber())) {
			throw new StaffPhoneNumberAlreadyExistsException(
					"This phone number already exists. Please add another phone number.");
		}

		Staff staff = new Staff();
		staff.setName(staffRequestDto.getName());
		staff.setEmail(staffRequestDto.getEmail());
		staff.setPhoneNumber(staffRequestDto.getPhoneNumber());
		staff.setRole(staffRequestDto.getRole());
		// Automatically defaults to OFF_SHIFT. The continuous scheduler will
		// switch it to ON_SHIFT if they are currently working!
		staff.setStatus(StaffStatus.OFF_SHIFT);
		staff.setIsActive(true);
		// Password handling: Use provided password if present, otherwise auto-generate
		String passwordToEncode;
		if (staffRequestDto.getPassword() != null && !staffRequestDto.getPassword().trim().isEmpty()) {
			passwordToEncode = staffRequestDto.getPassword();
		} else {
			String namePart = staffRequestDto.getName().length() >= 5 ? staffRequestDto.getName().substring(0, 5)
					: staffRequestDto.getName();
			String phonePart = staffRequestDto.getPhoneNumber().length() >= 4
					? staffRequestDto.getPhoneNumber().substring(staffRequestDto.getPhoneNumber().length() - 4)
					: staffRequestDto.getPhoneNumber();
			passwordToEncode = namePart + phonePart;
			System.out.println(passwordToEncode);
		}
		staff.setPassword(passwordEncoder.encode(passwordToEncode));

		// If image file is provided, upload to S3 and store URL in DB
		if (staffRequestDto.getFile() != null && !staffRequestDto.getFile().isEmpty()) {
			String imageUrl = s3Service.uploadFile(staffRequestDto.getFile(), "staff-avatars");
			staff.setAvatarUrl(imageUrl);
		}

		// Handle shifts
		if (staffRequestDto.getShifts() != null && !staffRequestDto.getShifts().trim().isEmpty()) {
			try {
				List<ShiftRequestDto> shiftList = objectMapper.readValue(staffRequestDto.getShifts(),
						new TypeReference<List<ShiftRequestDto>>() {
						});

				List<Shift> staffShifts = new ArrayList<>();
				for (ShiftRequestDto shiftReq : shiftList) {
					Shift shift = new Shift();
					shift.setStaff(staff);
					shift.setShiftDay(shiftReq.getShiftDay());
					shift.setStartTime(shiftReq.getStartTime());
					shift.setEndTime(shiftReq.getEndTime());
					shift.setStaffName(staff.getName()); // Set staffName for DB visibility
					shift.setIsActive(true);
					staffShifts.add(shift);
				}
				staff.setLisOfShift(staffShifts);
			} catch (Exception e) {
				throw new RuntimeException("Failed to parse shift details: " + e.getMessage());
			}
		}

		// Immediately calculate status based on initial shifts before first save
		staffStatusService.calculateAndSetStatus(staff);

		staffRepository.save(staff);

		StaffResponseWithMessageDto response = new StaffResponseWithMessageDto();
		response.setMessage("Staff created successfully");
		response.setStatus(200);
		return response;
	}

	@Override
	public StaffListResponseDto getAllStaff() {
		// Use the repository method that already filters by isActive and uses
		// EntityGraph
		List<Staff> staffEntities = staffRepository.findAllByIsActiveTrue();

		List<StaffDetailsDto> staffDtoList = new ArrayList<>();
		for (Staff staff : staffEntities) {
			StaffDetailsDto dto = new StaffDetailsDto();
			dto.setStaffId(staff.getStaffId());
			dto.setName(staff.getName());
			dto.setEmail(staff.getEmail());
			dto.setPhoneNumber(staff.getPhoneNumber());
			dto.setRole(staff.getRole());
			dto.setStatus(staff.getStatus());
			dto.setAvatarUrl(staff.getAvatarUrl());
			dto.setIsActive(staff.getIsActive());
			dto.setInitials(getInitials(staff.getName()));
			staffDtoList.add(dto);
		}

		StaffListResponseDto response = new StaffListResponseDto();
		response.setMessage("Staff list fetched successfully");
		response.setStatus(200);
		response.setStaffList(staffDtoList);
		return response;
	}

	// ─── GET BY ID — Get single staff member ───────────────────────────
	@Override
	public StaffSingleResponseDto getStaffById(Integer staffId) {

		Staff staff = staffRepository.findByStaffIdAndIsActiveTrue(staffId)
				.orElseThrow(() -> new StaffNotFoundException("Staff not found with ID: " + staffId));

		StaffSingleResponseDto response = new StaffSingleResponseDto();
		response.setMessage("Staff fetched successfully");
		response.setStatus(200);
		response.setStaffId(staff.getStaffId());
		response.setName(staff.getName());
		response.setEmail(staff.getEmail());
		response.setPhoneNumber(staff.getPhoneNumber());
		response.setRole(staff.getRole());
		response.setStaffStatus(staff.getStatus());
		response.setAvatarUrl(staff.getAvatarUrl());
		response.setIsActive(staff.getIsActive());
		response.setInitials(getInitials(staff.getName()));

		// Populate Shift Details
		if (staff.getLisOfShift() != null) {
			List<com.restaurant.pos.ResponseDto.ShiftDetailsDto> shiftDtoList = new ArrayList<>();
			for (com.restaurant.pos.entity.Shift shift : staff.getLisOfShift()) {
				if (Boolean.TRUE.equals(shift.getIsActive())) {
					com.restaurant.pos.ResponseDto.ShiftDetailsDto shiftDto = new com.restaurant.pos.ResponseDto.ShiftDetailsDto();
					shiftDto.setShiftId(shift.getShiftId());
					shiftDto.setStaffName(staff.getName());
					shiftDto.setShiftDay(shift.getShiftDay());
					shiftDto.setStartTime(shift.getStartTime());
					shiftDto.setEndTime(shift.getEndTime());
					shiftDto.setIsActive(shift.getIsActive());
					shiftDtoList.add(shiftDto);
				}
			}
			response.setShifts(shiftDtoList);
		}

		return response;
	}

	// ─── PUT — Update Staff ────────────────────────────────────────────
	@Override
	public StaffResponseWithMessageDto updateStaff(Integer staffId, StaffUpdateRequestDto staffUpdateRequestDto) {

		Staff existingStaff = staffRepository.findByStaffIdAndIsActiveTrue(staffId)
				.orElseThrow(() -> new StaffNotFoundException("Staff not found with ID: " + staffId));

		if (staffUpdateRequestDto.getName() != null)
			existingStaff.setName(staffUpdateRequestDto.getName());

		if (staffUpdateRequestDto.getEmail() != null
				&& !staffUpdateRequestDto.getEmail().equals(existingStaff.getEmail())) {
			if (staffRepository.existsByEmail(staffUpdateRequestDto.getEmail())) {
				throw new StaffAlreadyExistsException(
						"Staff with email '" + staffUpdateRequestDto.getEmail() + "' already exists!");
			}
			existingStaff.setEmail(staffUpdateRequestDto.getEmail());
		}

		if (staffUpdateRequestDto.getRole() != null)
			existingStaff.setRole(staffUpdateRequestDto.getRole());

		if (staffUpdateRequestDto.getStatus() != null)
			existingStaff.setStatus(staffUpdateRequestDto.getStatus());

		if (staffUpdateRequestDto.getPhoneNumber() != null
				&& !staffUpdateRequestDto.getPhoneNumber().equals(existingStaff.getPhoneNumber())) {
			if (!staffUpdateRequestDto.getPhoneNumber().matches("^\\d{10}$")) {
				throw new PhoneWrongException("Phone number must be exactly 10 digits");
			}
			if (staffRepository.existsByPhoneNumber(staffUpdateRequestDto.getPhoneNumber())) {
				throw new StaffPhoneNumberAlreadyExistsException(
						"This phone number already exists. Please add another phone number.");
			}
			existingStaff.setPhoneNumber(staffUpdateRequestDto.getPhoneNumber());
		}

		if (staffUpdateRequestDto.getIsActive() != null) {
			existingStaff.setIsActive(staffUpdateRequestDto.getIsActive());
			if (Boolean.FALSE.equals(staffUpdateRequestDto.getIsActive())) {
				existingStaff.setStatus(null);
			} else if (Boolean.TRUE.equals(staffUpdateRequestDto.getIsActive()) && existingStaff.getStatus() == null) {
				existingStaff.setStatus(StaffStatus.OFF_SHIFT);
			}
		}

		// Handle shifts update if provided
		if (staffUpdateRequestDto.getShifts() != null && !staffUpdateRequestDto.getShifts().trim().isEmpty()) {
			try {
				List<ShiftRequestDto> shiftList = objectMapper.readValue(staffUpdateRequestDto.getShifts(),
						new TypeReference<List<ShiftRequestDto>>() {
						});

				// Clear existing shifts (or mark as inactive if preferred, but usually updates
				// replace)
				// For simplicity here, we replace the list. In a production app, we might sync
				// them.
				if (existingStaff.getLisOfShift() != null) {
					existingStaff.getLisOfShift().clear();
				} else {
					existingStaff.setLisOfShift(new ArrayList<>());
				}

				for (ShiftRequestDto shiftReq : shiftList) {
					Shift shift = new Shift();
					shift.setStaff(existingStaff);
					shift.setShiftDay(shiftReq.getShiftDay());
					shift.setStartTime(shiftReq.getStartTime());
					shift.setEndTime(shiftReq.getEndTime());
					shift.setStaffName(existingStaff.getName()); // Set staffName for DB visibility
					shift.setIsActive(true);
					existingStaff.getLisOfShift().add(shift);
				}
			} catch (Exception e) {
				throw new RuntimeException("Failed to parse updated shift details: " + e.getMessage());
			}
		}

		staffRepository.save(existingStaff);

		// Immediately recalculate status based on new shifts
		staffStatusService.updateStaffStatus(existingStaff);

		StaffResponseWithMessageDto response = new StaffResponseWithMessageDto();
		response.setMessage("Staff updated successfully with ID: " + staffId);
		response.setStatus(200);
		return response;
	}

	// ─── DELETE — Soft Delete (set isActive = false) ───────────────────
	@Override
	public StaffResponseWithMessageDto deleteStaff(Integer staffId) {

		Staff existingStaff = staffRepository.findByStaffIdAndIsActiveTrue(staffId)
				.orElseThrow(() -> new StaffNotFoundException("Staff not found with ID: " + staffId));

		// Soft delete — set isActive to false.
		// We keep the status as is (or OFF_SHIFT) instead of null to avoid non-nullable
		// constraint violations
		existingStaff.setIsActive(false);
		if (existingStaff.getStatus() != null) {
			existingStaff.setStatus(StaffStatus.REMOVED);
		}
		staffRepository.save(existingStaff);

		StaffResponseWithMessageDto response = new StaffResponseWithMessageDto();
		response.setMessage("Staff deleted successfully with ID: " + staffId);
		response.setStatus(200);
		return response;
	}

	// ─── PATCH — Update Profile Picture (S3 upload) ────────────────────
	@Override
	public StaffResponseWithMessageDto updateProfilePicture(Integer staffId, MultipartFile file) {

		Staff existingStaff = staffRepository.findByStaffIdAndIsActiveTrue(staffId)
				.orElseThrow(() -> new StaffNotFoundException("Staff not found with ID: " + staffId));

		// Delete old image from S3 if it exists
		if (existingStaff.getAvatarUrl() != null && !existingStaff.getAvatarUrl().isEmpty()) {
			s3Service.deleteFile(existingStaff.getAvatarUrl());
		}

		// Upload new image to S3 bucket (stored in staff-avatars/ folder)
		String imageUrl = s3Service.uploadFile(file, "staff-avatars");

		// Save the new image URL in DB
		existingStaff.setAvatarUrl(imageUrl);
		staffRepository.save(existingStaff);

		StaffResponseWithMessageDto response = new StaffResponseWithMessageDto();
		response.setMessage("Profile picture updated successfully for Staff ID: " + staffId);
		response.setStatus(200);
		return response;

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
	public void calculateAndSetStatus(Staff staff) {
		if (staff == null || !Boolean.TRUE.equals(staff.getIsActive())) {
			return;
		}

		// Skip if they are explicitly marked as ON_LEAVE
		if (StaffStatus.ON_LEAVE.equals(staff.getStatus())) {
			return;
		}

		DayOfWeek currentDay = LocalDate.now(ZoneId.of("Asia/Kolkata")).getDayOfWeek();
		String todayString = currentDay.name();
		LocalTime currentTime = LocalTime.now(ZoneId.of("Asia/Kolkata"));

		boolean isOnShift = false;

		if (staff.getLisOfShift() != null) {
			for (Shift shift : staff.getLisOfShift()) {
				if (Boolean.TRUE.equals(shift.getIsActive())) {
					if (shift.getShiftDay() != null && shift.getShiftDay().equalsIgnoreCase(todayString)) {
						if (shift.getStartTime() != null && shift.getEndTime() != null) {
							// Check if current time is within shift time
							if (!currentTime.isBefore(shift.getStartTime())
									&& !currentTime.isAfter(shift.getEndTime().minusSeconds(1))) {
								isOnShift = true;
								break;
							}
						}
					}
				}
			}
		}

		StaffStatus newStatus = isOnShift ? StaffStatus.ON_SHIFT : StaffStatus.OFF_SHIFT;
		staff.setStatus(newStatus);
	}

	@Override
	public void updateStaffStatus(Staff staff) {
		if (staff == null)
			return;
		StaffStatus oldStatus = staff.getStatus();
		calculateAndSetStatus(staff);

		if (!staff.getStatus().equals(oldStatus)) {
			staffRepository.save(staff);
		}
	}

}
