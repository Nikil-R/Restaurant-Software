// ========================================
// Table Service - CRUD Operations
// ========================================

import { tableAPI } from '../utils/api'

// ========================================
// Types & Interfaces
// ========================================

export interface TableRequest {
  name: string
}

export interface TableItem {
  tableID: number
  tableName: string
}

// ========================================
// Table Service
// ========================================

class TableService {
  /**
   * Create a new table
   */
  async createTable(table: TableRequest) {
    return tableAPI.create(table)
  }

  /**
   * Get all tables
   */
  async getAllTables() {
    return tableAPI.getAll()
  }

  /**
   * Delete table by id
   */
  async deleteTable(id: number | string) {
    return tableAPI.delete(id)
  }
}

export const tableService = new TableService()
export default tableService
