package com.restaurant.pos.Iservice;

import com.restaurant.pos.entity.Staff;

public interface IStaffStatusService {
    void updateStaffStatus(Staff staff);
    void calculateAndSetStatus(Staff staff);
}
