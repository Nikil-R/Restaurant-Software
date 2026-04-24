package com.restaurant.pos.entity;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

@Entity
@Table(name = "dineIn_table")
public class DineIn {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer dineIn_Id;

	private String name;// Tab01

	@Column(name="is_active")
	private Boolean isActive = true;

	@Column(name="is_occupied")
	private Boolean isOccupied = false;

	@Column(nullable = false, updatable = false)
	private LocalDateTime created_at;

	@OneToMany(cascade = CascadeType.ALL,mappedBy = "dineIn")
	private List<Orders> orders = new ArrayList<Orders>();
	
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

	public Boolean getIsOccupied() {
		return isOccupied;
	}

	public void setIsOccupied(Boolean isOccupied) {
		this.isOccupied = isOccupied;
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

	public DineIn(Integer dineIn_Id, String name, Boolean isActive, Boolean isOccupied, LocalDateTime created_at,
			LocalDateTime updated_at) {
		super();
		this.dineIn_Id = dineIn_Id;
		this.name = name;
		this.isActive = isActive;
		this.isOccupied = isOccupied;
		this.created_at = created_at;
		this.updated_at = updated_at;
	}

	@Override
	public String toString() {
		return "DineIn [dineIn_Id=" + dineIn_Id + ", name=" + name + ", isActive=" + isActive + ", created_at="
				+ created_at + ", updated_at=" + updated_at + "]";
	}

}
