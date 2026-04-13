package com.restaurant.pos.ResponseDto;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.time.LocalDateTime;

// for Response for Post AddDineInTable
@JsonInclude(JsonInclude.Include.NON_NULL)
public class DineInResponseWithMessID_Dto {

	private String message;
	
	private Integer status;

	private Integer tableID;

	private String name;

	private Boolean is_active;

	private LocalDateTime created_at;

	private LocalDateTime updated_at;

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

	public Integer getTableID() {
		return tableID;
	}

	public void setTableID(Integer tableID) {
		this.tableID = tableID;
	}

	public String getName() {
		return name;
	}

	public void setName(String name) {
		this.name = name;
	}

	public Boolean getIs_active() {
		return is_active;
	}

	public void setIs_active(Boolean is_active) {
		this.is_active = is_active;
	}

	public LocalDateTime getCreated_at() {
		return created_at;
	}

	public void setCreated_at(LocalDateTime created_at) {
		this.created_at = created_at;
	}

	public LocalDateTime getUpdated_at() {
		return updated_at;
	}

	public void setUpdated_at(LocalDateTime updated_at) {
		this.updated_at = updated_at;
	}

}
