package com.restaurant.pos.Iservice.impl;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.restaurant.pos.Enum.StaffStatus;
import com.restaurant.pos.Iservice.IStaffStatusService;
import com.restaurant.pos.entity.Shift;
import com.restaurant.pos.entity.Staff;
import com.restaurant.pos.repository.StaffRepository;

@Service
public class StaffStatusServiceImpl implements IStaffStatusService {

    private final StaffRepository staffRepository;

    @Autowired
    public StaffStatusServiceImpl(StaffRepository staffRepository) {
        this.staffRepository = staffRepository;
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
                            if (!currentTime.isBefore(shift.getStartTime()) && !currentTime.isAfter(shift.getEndTime().minusSeconds(1))) {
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
        if (staff == null) return;
        StaffStatus oldStatus = staff.getStatus();
        calculateAndSetStatus(staff);
        
        if (!staff.getStatus().equals(oldStatus)) {
            staffRepository.save(staff);
        }
    }
}
