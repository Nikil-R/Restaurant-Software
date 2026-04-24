package com.restaurant.pos.scheduler;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.restaurant.pos.Enum.StaffStatus;
import com.restaurant.pos.entity.Shift;
import com.restaurant.pos.entity.Staff;
import com.restaurant.pos.repository.StaffRepository;

@Component
public class StaffStatusScheduler {

	private final StaffRepository staffRepository;

	@Autowired
	public StaffStatusScheduler(StaffRepository staffRepository) {
		this.staffRepository = staffRepository;
	}

	@Scheduled(fixedRate = 60000) // Runs every 60 seconds (1 minute)
	@Transactional
	public void updateStaffShiftStatus() {
		List<Staff> allStaff = staffRepository.findAllByIsActiveTrue();
		if (allStaff == null || allStaff.isEmpty()) {
			return;
		}

		DayOfWeek currentDay = LocalDate.now(ZoneId.of("Asia/Kolkata")).getDayOfWeek();
		String todayString = currentDay.name(); // e.g., MONDAY, TUESDAY
		
		// If your JVM is in a different timezone than your database/local computer, 
		// LocalTime.now() might be completely off. (e.g. UTC instead of IST)
		LocalTime currentTime = LocalTime.now(ZoneId.of("Asia/Kolkata"));
        System.out.println("Scheduler Run: Checking Staff Shifts at Day = " + todayString + " | Time = " + currentTime);

		for (Staff staff : allStaff) {
			// Skip if they are explicitly marked as ON_LEAVE
			if (StaffStatus.ON_LEAVE.equals(staff.getStatus())) {
				continue;
			}

			boolean isOnShift = false;

			if (staff.getLisOfShift() != null) {
				for (Shift shift : staff.getLisOfShift()) {
					if (Boolean.TRUE.equals(shift.getIsActive())) {
						if (shift.getShiftDay() != null && shift.getShiftDay().equalsIgnoreCase(todayString)) {
							if (shift.getStartTime() != null && shift.getEndTime() != null) {
								// Check if current time is within shift time
								if (!currentTime.isBefore(shift.getStartTime()) && !currentTime.isAfter(shift.getEndTime().minusSeconds(1))) {
									System.out.println("--> MATCH FOUND! Setting Staff ID " + staff.getStaffId() + " ON_SHIFT");
									isOnShift = true;
									break;
								}
							}
						}
					}
				}
			}

			StaffStatus newStatus = isOnShift ? StaffStatus.ON_SHIFT : StaffStatus.OFF_SHIFT;
			
			// Only trigger a DB update if the status has actually changed
			if (!newStatus.equals(staff.getStatus())) {
				staff.setStatus(newStatus);
				staffRepository.save(staff);
			}
		}
	}
}
