// Script para analisar o banco de dados mockado
const mockData = require('../src/lib/mockData.ts');

function analyzeDatabase() {
  console.log('=== ANÁLISE DO BANCO DE DADOS - TENANT MODELO ===\n');
  
  let totalRecords = 0;
  const tables = [];
  
  // Analisar cada tabela no mockData
  Object.entries(mockData.mockData || mockData).forEach(([tableName, records]) => {
    if (Array.isArray(records)) {
      const count = records.length;
      totalRecords += count;
      tables.push({
        table: tableName,
        count: count,
        sample: records[0] ? Object.keys(records[0]).join(', ') : 'N/A'
      });
    }
  });
  
  // Ordenar por quantidade de registros
  tables.sort((a, b) => b.count - a.count);
  
  console.log('📊 RESUMO POR TABELA:\n');
  tables.forEach(({ table, count, sample }) => {
    console.log(`${table.toUpperCase().padEnd(25)} | ${count.toString().padStart(3)} registros`);
  });
  
  console.log(`\n📈 TOTAL GERAL: ${totalRecords} registros\n`);
  
  // Análise detalhada das principais tabelas
  console.log('🔍 ANÁLISE DETALHADA:\n');
  
  const importantTables = ['services', 'patients', 'professionals', 'appointments', 'contracts'];
  importantTables.forEach(tableName => {
    const table = tables.find(t => t.table === tableName);
    if (table) {
      console.log(`${tableName.toUpperCase()}:`);
      console.log(`  - ${table.count} registros`);
      console.log(`  - Campos: ${table.sample}`);
      console.log('');
    }
  });
  
  return { tables, totalRecords };
}

// Executar análise
if (require.main === module) {
  analyzeDatabase();
}

module.exports = { analyzeDatabase };
