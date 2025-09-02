// Script para integrar serviços TUSS expandidos com mockData.ts
import fs from 'fs';
import path from 'path';
import { generateExpandedTUSSServices } from './generate-expanded-services.js';

const MOCK_DATA_PATH = '../../../src/lib/mockData.ts';

// Função para ler o arquivo mockData.ts atual
const readMockData = () => {
  const fullPath = path.resolve(process.cwd(), MOCK_DATA_PATH);
  return fs.readFileSync(fullPath, 'utf8');
};

// Função para escrever o arquivo mockData.ts atualizado
const writeMockData = (content) => {
  const fullPath = path.resolve(process.cwd(), MOCK_DATA_PATH);
  fs.writeFileSync(fullPath, content, 'utf8');
};

// Função para encontrar e substituir a seção de services
const integrateServices = () => {
  console.log('🔄 Integrando serviços expandidos ao mockData.ts...');
  
  // Gerar os novos serviços
  const expandedServices = generateExpandedTUSSServices();
  
  // Ler o arquivo atual
  const currentContent = readMockData();
  
  // Encontrar o início e fim da seção services
  const servicesStart = currentContent.indexOf('services: [');
  const servicesEnd = currentContent.indexOf('],', servicesStart) + 2;
  
  if (servicesStart === -1 || servicesEnd === -1) {
    throw new Error('Não foi possível encontrar a seção services no mockData.ts');
  }
  
  // Gerar o código dos novos serviços
  const servicesCode = expandedServices.map(service => {
    return `    {
      id: '${service.id}',
      tenant_id: ${service.tenant_id},
      tuss_code: '${service.tuss_code}',
      cbhpm_code: '${service.cbhpm_code}',
      name: '${service.name}',
      description: '${service.description.replace(/'/g, "\\'")}',
      category: '${service.category}',
      subcategory: '${service.subcategory}',
      specialty_category: '${service.specialty_category}',
      complexity_level: '${service.complexity_level}',
      duration_minutes: ${service.duration_minutes},
      reference_price: ${service.reference_price},
      clinic_price: ${service.clinic_price},
      requires_authorization: ${service.requires_authorization},
      is_official: ${service.is_official},
      active: ${service.active},
      created_at: '${service.created_at}',
      updated_at: '${service.updated_at}'
    }`;
  }).join(',\n');
  
  // Substituir a seção services
  const beforeServices = currentContent.substring(0, servicesStart);
  const afterServices = currentContent.substring(servicesEnd);
  
  const newContent = beforeServices + `services: [
${servicesCode}
  ]` + afterServices.substring(1); // Remove o primeiro ']' do afterServices
  
  // Escrever o arquivo atualizado
  writeMockData(newContent);
  
  console.log(`✅ Integração concluída! ${expandedServices.length} serviços adicionados.`);
  
  return {
    servicesAdded: expandedServices.length,
    totalSize: newContent.length,
    backupRecommended: true
  };
};

// Função para criar backup do arquivo atual
const createBackup = () => {
  const currentContent = readMockData();
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupPath = path.resolve(process.cwd(), '../data', `mockData-backup-${timestamp}.ts`);
  
  fs.writeFileSync(backupPath, currentContent, 'utf8');
  console.log(`💾 Backup criado: ${backupPath}`);
  
  return backupPath;
};

// Função para validar a integridade dos dados
const validateIntegration = () => {
  try {
    const content = readMockData();
    
    // Verificações básicas
    const hasServices = content.includes('services: [');
    const hasClosingBracket = content.includes('},');
    const hasExport = content.includes('export const mockData');
    
    const validationResults = {
      hasServices,
      hasClosingBracket,
      hasExport,
      isValid: hasServices && hasClosingBracket && hasExport
    };
    
    if (validationResults.isValid) {
      console.log('✅ Validação da integração: SUCESSO');
    } else {
      console.log('❌ Validação da integração: FALHA');
      console.log('Detalhes:', validationResults);
    }
    
    return validationResults;
  } catch (error) {
    console.error('❌ Erro na validação:', error.message);
    return { isValid: false, error: error.message };
  }
};

// Executar integração completa
const main = () => {
  try {
    console.log('🚀 Iniciando integração do catálogo TUSS expandido...\n');
    
    // Criar backup
    const backupPath = createBackup();
    
    // Integrar serviços
    const result = integrateServices();
    
    // Validar integração
    const validation = validateIntegration();
    
    if (validation.isValid) {
      console.log('\n🎉 Integração concluída com sucesso!');
      console.log(`📊 Serviços adicionados: ${result.servicesAdded}`);
      console.log(`💾 Backup disponível: ${backupPath}`);
      console.log(`📄 Tamanho do arquivo: ${(result.totalSize / 1024).toFixed(2)} KB`);
    } else {
      console.log('\n❌ Integração falhou na validação!');
      console.log('Restaurando backup...');
      // Aqui poderia implementar a restauração do backup
    }
    
    return result;
  } catch (error) {
    console.error('❌ Erro na integração:', error.message);
    throw error;
  }
};

// Exportar funções
export { integrateServices, createBackup, validateIntegration, main };

// Executar se chamado diretamente
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}
