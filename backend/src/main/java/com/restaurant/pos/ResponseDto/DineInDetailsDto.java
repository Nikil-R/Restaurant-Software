package com.restaurant.pos.ResponseDto;

public class DineInDetailsDto {
    private Integer tableID;
    private String tableName;

    public DineInDetailsDto() {
    }

    public DineInDetailsDto(Integer tableID, String tableName) {
        this.tableID = tableID;
        this.tableName = tableName;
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
}
