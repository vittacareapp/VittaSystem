import { mockData } from './mockData';

// Query builder class to handle method chaining
class QueryBuilder {
  private table: string;
  private data: any[];
  private selectedColumns: string = '*';
  private filters: Array<{ column: string; operator: string; value: any }> = [];
  private orderBy: { column: string; ascending: boolean } | null = null;

  constructor(table: string, data: any[]) {
    this.table = table;
    this.data = data || [];
  }

  select(columns: string = '*') {
    this.selectedColumns = columns;
    return this;
  }

  eq(column: string, value: any) {
    this.filters.push({ column, operator: 'eq', value });
    return this;
  }

  not(column: string, operator: string, value: any) {
    if (operator === 'is' && value === null) {
      this.filters.push({ column, operator: 'is_not_null', value: null });
    } else {
      this.filters.push({ column, operator: 'not_' + operator, value });
    }
    return this;
  }

  gte(column: string, value: any) {
    this.filters.push({ column, operator: 'gte', value });
    return this;
  }

  order(column: string, options?: { ascending?: boolean }) {
    this.orderBy = {
      column,
      ascending: options?.ascending !== false
    };
    return this;
  }

  // This method is called when the query is awaited
  then(resolve: (value: any) => void, reject?: (reason?: any) => void) {
    try {
      let filteredData = [...this.data];

      // Apply filters
      this.filters.forEach(filter => {
        filteredData = filteredData.filter(row => {
          const rowValue = row[filter.column];
          
          switch (filter.operator) {
            case 'eq':
              return rowValue === filter.value;
            case 'is_not_null':
              return rowValue !== null && rowValue !== undefined;
            case 'gte':
              if (typeof rowValue === 'string' && typeof filter.value === 'string') {
                return rowValue >= filter.value;
              }
              if (typeof rowValue === 'number' && typeof filter.value === 'number') {
                return rowValue >= filter.value;
              }
              return String(rowValue) >= String(filter.value);
            default:
              return true;
          }
        });
      });

      // Apply ordering
      if (this.orderBy) {
        filteredData.sort((a, b) => {
          const aVal = a[this.orderBy!.column];
          const bVal = b[this.orderBy!.column];
          
          let comparison = 0;
          if (aVal < bVal) comparison = -1;
          else if (aVal > bVal) comparison = 1;
          
          return this.orderBy!.ascending ? comparison : -comparison;
        });
      }

      // Apply column selection
      let result = filteredData;
      if (this.selectedColumns !== '*' && typeof this.selectedColumns === 'string' && this.selectedColumns.includes(',')) {
        const cols = this.selectedColumns.split(',').map(c => c.trim());
        result = filteredData.map(row => {
          const filtered: any = {};
          cols.forEach(col => {
            if (row[col] !== undefined) filtered[col] = row[col];
          });
          return filtered;
        });
      }

      resolve({ data: result, error: null });
    } catch (error) {
      if (reject) {
        reject({ data: null, error });
      } else {
        resolve({ data: null, error });
      }
    }
  }

  single() {
    return {
      then: (resolve: (value: any) => void, reject?: (reason?: any) => void) => {
        this.then((result: any) => {
          if (result.error) {
            resolve(result);
            return;
          }
          
          const data = result.data;
          if (Array.isArray(data)) {
            if (data.length === 0) {
              resolve({ data: null, error: { code: 'PGRST116', message: 'No rows found' } });
            } else {
              resolve({ data: data[0], error: null });
            }
          } else {
            resolve({ data: data, error: null });
          }
        }, reject);
      }
    };
  }
}

// Update builder for handling updates
class UpdateBuilder {
  private table: string;
  private data: any[];
  private updateData: any;
  private filters: Array<{ column: string; operator: string; value: any }> = [];

  constructor(table: string, data: any[], updateData: any) {
    this.table = table;
    this.data = data;
    this.updateData = updateData;
  }

  eq(column: string, value: any) {
    this.filters.push({ column, operator: 'eq', value });
    return this;
  }

  select() {
    return {
      then: (resolve: (value: any) => void, reject?: (reason?: any) => void) => {
        try {
          const updatedRows: any[] = [];
          
          for (let i = 0; i < this.data.length; i++) {
            let shouldUpdate = true;
            
            // Check all filters
            for (const filter of this.filters) {
              if (this.data[i][filter.column] !== filter.value) {
                shouldUpdate = false;
                break;
              }
            }
            
            if (shouldUpdate) {
              this.data[i] = {
                ...this.data[i],
                ...this.updateData,
                updated_at: new Date().toISOString()
              };
              updatedRows.push(this.data[i]);
            }
          }
          
          resolve({ data: updatedRows, error: null });
        } catch (error) {
          if (reject) {
            reject({ data: null, error });
          } else {
            resolve({ data: null, error });
          }
        }
      }
    };
  }
}

// Delete builder for handling deletions
class DeleteBuilder {
  private table: string;
  private data: any[];
  private filters: Array<{ column: string; operator: string; value: any }> = [];

  constructor(table: string, data: any[]) {
    this.table = table;
    this.data = data;
  }

  eq(column: string, value: any) {
    this.filters.push({ column, operator: 'eq', value });
    return this;
  }

  then(resolve: (value: any) => void, reject?: (reason?: any) => void) {
    try {
      const deletedRows: any[] = [];
      
      // Find and remove matching rows
      for (let i = this.data.length - 1; i >= 0; i--) {
        let shouldDelete = true;
        
        // Check all filters
        for (const filter of this.filters) {
          if (this.data[i][filter.column] !== filter.value) {
            shouldDelete = false;
            break;
          }
        }
        
        if (shouldDelete) {
          deletedRows.push(this.data[i]);
          this.data.splice(i, 1);
        }
      }
      
      resolve({ data: deletedRows, error: null });
    } catch (error) {
      if (reject) {
        reject({ data: null, error });
      } else {
        resolve({ data: null, error });
      }
    }
  }
}

// Insert builder for handling insertions
class InsertBuilder {
  private table: string;
  private data: any[];
  private insertData: any[];
  private generateId: () => string;

  constructor(table: string, data: any[], insertData: any[], generateId: () => string) {
    this.table = table;
    this.data = data;
    this.insertData = insertData;
    this.generateId = generateId;
  }

  select() {
    return {
      then: (resolve: (value: any) => void, reject?: (reason?: any) => void) => {
        try {
          if (!Array.isArray(this.insertData) || this.insertData.length === 0) {
            resolve({ data: [], error: null });
            return;
          }
          
          const results = this.insertData.map(record => {
            const newRecord = {
              ...record,
              id: record.id || this.generateId(),
              created_at: record.created_at || new Date().toISOString(),
              updated_at: record.updated_at || new Date().toISOString()
            };
            
            this.data.push(newRecord);
            return newRecord;
          });
          
          resolve({ data: results, error: null });
        } catch (error) {
          if (reject) {
            reject({ data: null, error });
          } else {
            resolve({ data: null, error });
          }
        }
      },
      single: () => {
        return {
          then: (resolve: (value: any) => void, reject?: (reason?: any) => void) => {
            try {
              if (!Array.isArray(this.insertData) || this.insertData.length === 0) {
                resolve({ data: null, error: null });
                return;
              }
              
              const record = this.insertData[0];
              const newRecord = {
                ...record,
                id: record.id || this.generateId(),
                created_at: record.created_at || new Date().toISOString(),
                updated_at: record.updated_at || new Date().toISOString()
              };
              
              this.data.push(newRecord);
              resolve({ data: newRecord, error: null });
            } catch (error) {
              if (reject) {
                reject({ data: null, error });
              } else {
                resolve({ data: null, error });
              }
            }
          }
        };
      }
    };
  }

  single() {
    return {
      then: (resolve: (value: any) => void, reject?: (reason?: any) => void) => {
        try {
          if (!Array.isArray(this.insertData) || this.insertData.length === 0) {
            resolve({ data: null, error: null });
            return;
          }
          
          const record = this.insertData[0];
          const newRecord = {
            ...record,
            id: record.id || this.generateId(),
            created_at: record.created_at || new Date().toISOString(),
            updated_at: record.updated_at || new Date().toISOString()
          };
          
          this.data.push(newRecord);
          resolve({ data: newRecord, error: null });
        } catch (error) {
          if (reject) {
            reject({ data: null, error });
          } else {
            resolve({ data: null, error });
          }
        }
      }
    };
  }
}

// Pure JavaScript in-memory database for browser compatibility
class MockSupabaseClient {
  private tables: Record<string, any[]> = {};

  constructor() {
    this.initializeDatabase();
    this.insertMockData();
  }

  private initializeDatabase() {
    // Initialize empty tables
    const tableNames = [
      'tenants',
      'tenant_users',
      'profiles',
      'patients',
      'professionals',
      'services',
      'appointments',
      'contracts',
      'odontogram_entries',
      'account_groups',
      'cost_centers',
      'chart_of_accounts',
      'bank_accounts',
      'suppliers',
      'customers',
      'financial_categories',
      'accounts_payable',
      'accounts_receivable',
      'installments',
      'payments',
      'purchase_orders'
    ];

    tableNames.forEach(table => {
      this.tables[table] = [];
    });
  }

  private insertMockData() {
    // Insert mock data into tables
    Object.entries(mockData).forEach(([table, records]) => {
      if (Array.isArray(records) && records.length > 0) {
        this.tables[table] = [...records];
      }
    });
    
    // Inicializar tabela de profissionais se não existir
    if (!this.tables['professionals']) {
      this.tables['professionals'] = [];
    }
    
    // Inicializar outras tabelas importantes se não existirem
    const essentialTables = ['patients', 'services', 'appointments', 'contracts', 'odontogram_entries'];
    essentialTables.forEach(table => {
      if (!this.tables[table]) {
        this.tables[table] = [];
      }
    });
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9) + '-' + Date.now().toString(36);
  }

  // Simulate Supabase interface
  from(table: string) {
    return {
      select: (columns = '*') => {
        return new QueryBuilder(table, this.tables[table] || []).select(columns);
      },
      insert: (data: any[]) => {
        return new InsertBuilder(table, this.tables[table] || [], data, this.generateId.bind(this));
      },
      update: (data: any) => {
        return new UpdateBuilder(table, this.tables[table] || [], data);
      },
      delete: () => {
        return new DeleteBuilder(table, this.tables[table] || []);
      }
    };
  }

  // Additional utility methods for debugging
  getAllTables() {
    return Object.keys(this.tables);
  }

  getTableData(tableName: string) {
    return this.tables[tableName] || [];
  }

  clearTable(tableName: string) {
    this.tables[tableName] = [];
  }
}

// Global database instance
let dbInstance: MockSupabaseClient | null = null;

export const getDatabase = () => {
  if (!dbInstance) {
    dbInstance = new MockSupabaseClient();
  }
  return dbInstance;
};

// Export as supabase for compatibility
export const supabase = getDatabase();
export const CURRENT_TENANT_ID = '11111111-1111-1111-1111-111111111111';
export const CURRENT_USER_ID = '22222222-2222-2222-2222-222222222222';