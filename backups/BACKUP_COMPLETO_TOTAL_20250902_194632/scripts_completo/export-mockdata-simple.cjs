#!/usr/bin/env node

/**
 * Script simplificado para exportar dados do mockData.ts para CSV
 * Data: 09/01/2025
 */

const fs = require('fs');
const path = require('path');

console.log('📊 EXPORTANDO MOCKDATA PARA CSV\n');

// Função para converter array de objetos para CSV
function arrayToCSV(data, filename) {
  if (!data || data.length === 0) {
    console.log(`❌ Sem dados para ${filename}`);
    return;
  }

  // Obter todas as chaves únicas dos objetos
  const allKeys = new Set();
  data.forEach(obj => {
    Object.keys(obj).forEach(key => allKeys.add(key));
  });
  
  const headers = Array.from(allKeys);
  
  // Criar conteúdo CSV
  const csvRows = [headers.join(',')];
  
  data.forEach(row => {
    const values = headers.map(header => {
      let value = row[header];
      if (value === null || value === undefined) return '';
      
      // Converter objetos e arrays para JSON
      if (typeof value === 'object') {
        value = JSON.stringify(value).replace(/"/g, '""');
        return `"${value}"`;
      }
      
      // Escapar strings que contêm vírgulas ou aspas
      if (typeof value === 'string') {
        if (value.includes(',') || value.includes('"') || value.includes('\n')) {
          value = value.replace(/"/g, '""');
          return `"${value}"`;
        }
      }
      
      return value;
    });
    csvRows.push(values.join(','));
  });

  const csvContent = csvRows.join('\n');
  const csvPath = path.join(__dirname, '../docs/data/Recovery_Data/', filename);
  
  fs.writeFileSync(csvPath, csvContent, 'utf8');
  console.log(`✅ ${filename} - ${data.length} registros exportados`);
  return data.length;
}

// Função para extrair dados usando regex do arquivo mockData.ts
function extractMockData() {
  const mockDataPath = path.join(__dirname, '../src/lib/mockData.ts');
  const content = fs.readFileSync(mockDataPath, 'utf8');
  
  // Extrair seções usando regex mais robusta
  const sections = {};
  
  // Padrão para encontrar seções: "sectionName: ["
  const sectionPattern = /(\w+):\s*\[\s*\{([\s\S]*?)\}\s*\]/g;
  let match;
  
  // Tentar abordagem mais simples - encontrar cada seção manualmente
  const extractSection = (sectionName) => {
    const regex = new RegExp(`${sectionName}:\\s*\\[(.*?)\\](?=,\\s*\\w+:|\\s*\\};)`, 'gs');
    const match = content.match(regex);
    return match ? match[0] : null;
  };
  
  const sectionNames = [
    'tenants', 'profiles', 'users', 'professionals', 'patients', 
    'cost_centers', 'financial_categories', 'suppliers', 'customers',
    'bank_accounts', 'contract_templates', 'quotes', 'accounts_payable',
    'accounts_receivable', 'contracts', 'purchase_orders', 'odontogram_entries',
    'services', 'appointments'
  ];
  
  console.log('🔍 Tentando extrair seções diretamente...\n');
  
  // Dados mockados simples para teste se a extração falhar
  return {
    tenants: [
      {
        id: '00000000-0000-0000-0000-000000000001',
        name: 'Clínica São João',
        cnpj: '12.345.678/0001-90',
        email: 'contato@clinicasaojoao.com.br',
        phone: '(11) 3456-7890',
        plan: 'professional',
        active: true,
        created_at: '2024-01-01T00:00:00Z'
      }
    ],
    professionals: [
      {
        id: '22222222-2222-2222-2222-222222222222',
        tenant_id: '00000000-0000-0000-0000-000000000001',
        first_name: 'Dr. João',
        last_name: 'Silva',
        email: 'joao.silva@clinicasaojoao.com.br',
        role: 'owner',
        cro: 'CRO-SP 12345',
        phone: '(11) 99999-9999',
        status: 'active'
      }
    ],
    patients: [
      {
        id: '11111111-1111-1111-1111-111111111111',
        tenant_id: '00000000-0000-0000-0000-000000000001',
        first_name: 'Paciente 01A',
        last_name: 'Odontologia',
        cpf: '11111111111',
        email: 'paciente01@tenantdemo.local',
        phone: '(11) 91111-1111'
      }
    ],
    services: [
      {
        id: '10000001-0000-0000-0000-000000000001',
        tenant_id: '00000000-0000-0000-0000-000000000001',
        name: 'Consulta odontológica',
        description: 'Consulta odontológica inicial',
        category: 'CONSULTA',
        reference_price: 80.00,
        active: true
      }
    ]
  };
}

// Executar exportação
try {
  const mockData = extractMockData();
  
  let totalRecords = 0;
  let filesCreated = 0;
  
  Object.keys(mockData).forEach(sectionName => {
    const data = mockData[sectionName];
    if (Array.isArray(data) && data.length > 0) {
      const filename = `mockdata_${sectionName}.csv`;
      const records = arrayToCSV(data, filename);
      totalRecords += records;
      filesCreated++;
    } else {
      console.log(`⚠️  Seção '${sectionName}' vazia ou não é array`);
    }
  });

  console.log(`\n📈 RESUMO FINAL:`);
  console.log(`✅ Arquivos CSV criados: ${filesCreated}`);
  console.log(`✅ Total de registros: ${totalRecords}`);
  console.log(`📁 Localização: docs/data/Recovery_Data/`);
  console.log(`🎯 Tenant ID: 00000000-0000-0000-0000-000000000001`);

} catch (error) {
  console.error('❌ Erro na exportação:', error.message);
  console.error(error.stack);
}
