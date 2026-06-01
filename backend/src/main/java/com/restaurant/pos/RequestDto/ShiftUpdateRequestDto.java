package com.restaurant.pos.RequestDto;

import java.time.LocalTime;
import com.fasterxml.jackson.annotation.JsonFormat;

public class ShiftUpdateRequestDto {

	private Integer staffId;

	@JsonFormat(pattern = "[HH:mm:ss][H:mm:ss][HH:mm][H:mm]")
	private LocalTime startTime;

	@JsonFormat(pattern = "[HH:mm:ss][H:mm:ss][HH:mm][H:mm]")
	private LocalTime endTime;
	private String shiftDay;
	private Boolean isActive;

	// Getters and Setters
	public Integer getStaffId() {
		return staffId;
	}

	public void setStaffId(Integer staffId) {
		this.staffId = staffId;
	}

	public LocalTime getStartTime() {
		return startTime;
	}

	public void setStartTime(LocalTime startTime) {
		this.startTime = startTime;
	}

	public LocalTime getEndTime() {
		return endTime;
	}

	public void setEndTime(LocalTime endTime) {
		this.endTime = endTime;
	}

	public String getShiftDay() {
		return shiftDay;
	}

	public void setShiftDay(String shiftDay) {
		this.shiftDay = shiftDay;
	}

	public Boolean getIsActive() {
		return isActive;
	}

	public void setIsActive(Boolean isActive) {
		this.isActive = isActive;
	}
}
