package com.restaurant.pos.ResponseDto;

import java.util.List;

public class DineInListResponseDto {
    private String message;
    private Integer status;
    private List<DineInDetailsDto> details;

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public Integer getStatus() {
        return status;
    }

    public void setStatus(Integer status) {
        this.status = status;
    }

    public List<DineInDetailsDto> getDetails() {
        return details;
    }

    public void setDetails(List<DineInDetailsDto> details) {
        this.details = details;
    }
}
