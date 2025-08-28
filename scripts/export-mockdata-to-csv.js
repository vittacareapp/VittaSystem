#!/usr/bin/env node

/**
 * Script para exportar dados do mockData.ts para arquivos CSV
 * Data: 09/01/2025
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Importar dados mock
const mockDataPath = path.join(__dirname, '../src/lib/mockData.ts');

console.log('📊 EXPORTANDO MOCKDATA PARA CSV\n');

// Função para converter objeto para CSV
function objectToCSV(data, filename) {
  if (!data || data.length === 0) {
    console.log(`❌ Sem dados para ${filename}`);
    return;
  }

  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map(row => 
      headers.map(header => {
        let value = row[header];
        if (value === null || value === undefined) value = '';
        if (typeof value === 'object') value = JSON.stringify(value);
        if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
          value = `"${value.replace(/"/g, '""')}"`;
        }
        return value;
      }).join(',')
    )
  ].join('\n');

  const csvPath = path.join(__dirname, '../docs/data/Recovery_Data/', filename);
  fs.writeFileSync(csvPath, csvContent, 'utf8');
  console.log(`✅ ${filename} - ${data.length} registros exportados`);
}

// Ler e executar o arquivo mockData.ts para extrair os dados
try {
  // Ler o arquivo mockData.ts
  let mockDataContent = fs.readFileSync(mockDataPath, 'utf8');
  
  // Remover imports e exports para execução
  mockDataContent = mockDataContent.replace(/^import.*$/gm, '');
  mockDataContent = mockDataContent.replace(/^export.*$/gm, '');
  
  // Definir constantes necessárias
  const TENANT_ID = '00000000-0000-0000-0000-000000000001';
  const USER_ID = '22222222-2222-2222-2222-222222222222';
  
  // Função para gerar UUID (simplificada para o contexto)
  function uuidv4() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c == 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  // Avaliar o conteúdo do arquivo
  eval(mockDataContent);
  
  // Extrair e exportar cada seção de dados
  const sections = [
    'tenants',
    'profiles', 
    'users',
    'professionals',
    'patients',
    'cost_centers',
    'financial_categories',
    'suppliers',
    'customers',
    'bank_accounts',
    'contract_templates',
    'quotes',
    'accounts_payable',
    'accounts_receivable',
    'contracts',
    'purchase_orders',
    'odontogram_entries',
    'services',
    'appointments'
  ];

  console.log('🔍 Seções de dados identificadas para exportação:\n');

  let totalRecords = 0;
  sections.forEach(section => {
    if (mockData[section] && Array.isArray(mockData[section])) {
      const filename = `mockdata_${section}.csv`;
      objectToCSV(mockData[section], filename);
      totalRecords += mockData[section].length;
    } else {
      console.log(`⚠️  Seção '${section}' não encontrada ou vazia`);
    }
  });

  console.log(`\n📈 RESUMO FINAL:`);
  console.log(`✅ Total de registros exportados: ${totalRecords}`);
  console.log(`📁 Arquivos salvos em: docs/data/Recovery_Data/`);
  console.log(`🎯 Tenant ID usado: ${TENANT_ID}`);

} catch (error) {
  console.error('❌ Erro na exportação:', error.message);
  process.exit(1);
}
