package com.restaurant.pos.ResponseDto;

public class DineInDetailsDto {
    private Integer tableID;
    private String tableName;
    private Boolean isOccupied;

    public DineInDetailsDto() {
    }

    public DineInDetailsDto(Integer tableID, String tableName, Boolean isOccupied) {
        this.tableID = tableID;
        this.tableName = tableName;
        this.isOccupied = isOccupied;
    }

    public Integer getTableID() {
        return tableID;
    }

    public void setTableID(Integer tableID) {
        this.tableID = tableID;
    }

    public String getTableName() {
        return tableName;
    }

    public void setTableName(String tableName) {
        this.tableName = tableName;
    }

    public Boolean getIsOccupied() {
        return isOccupied;
    }

    public void setIsOccupied(Boolean isOccupied) {
        this.isOccupied = isOccupied;
    }
}
