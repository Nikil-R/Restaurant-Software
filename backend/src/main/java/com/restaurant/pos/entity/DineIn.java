package com.restaurant.pos.entity;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

import jakarta.persistence.Id;

@Entity
@Table(name = "dineIn_table")
public class DineIn {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer dineIn_Id;

	private String name;// Tab01

	@Column(name="is_active")
	private Boolean isActive = true;

	@Column(nullable = false, updatable = false)
	private LocalDateTime created_at;

//	private  created_bY; this comes with relationShip User

//	private updated_by;  this comes with relationShip User

	@Column(nullable = false)
	private LocalDateTime updated_at;

	@PrePersist
	public void onCreate() {
		this.created_at = LocalDateTime.now();
		this.updated_at = LocalDateTime.now();
	}

	@PreUpdate
	public void onUpdate() {
		this.updated_at = LocalDateTime.now();
	}

	// setters & getters
	public Integer getDineIn_Id() {
		return dineIn_Id;
	}

	public void setDineIn_Id(Integer dineIn_Id) {
		this.dineIn_Id = dineIn_Id;
	}

	public String getName() {
		return name;
	}

	public void setName(String name) {
		this.name = name;
	}

	public Boolean getIsActive() {
		return isActive;
	}

	public void setIsActive(Boolean isActive) {
		this.isActive = isActive;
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

	public DineIn() {
		// TODO Auto-generated constructor stub
	}

	public DineIn(Integer dineIn_Id, String name, Boolean isActive, LocalDateTime created_at,
			LocalDateTime updated_at) {
		super();
		this.dineIn_Id = dineIn_Id;
		this.name = name;
		this.isActive = isActive;
		this.created_at = created_at;
		this.updated_at = updated_at;
	}

	@Override
	public String toString() {
		return "DineIn [dineIn_Id=" + dineIn_Id + ", name=" + name + ", isActive=" + isActive + ", created_at="
				+ created_at + ", updated_at=" + updated_at + "]";
	}

}
