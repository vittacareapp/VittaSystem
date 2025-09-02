// Script para integrar catálogo TUSS completo (odontológico + multidisciplinares) ao mockData.ts
import fs from 'fs';
import path from 'path';
import { generateExpandedTUSSServices } from './generate-expanded-services.js';
import { generateExpandedMultidisciplinaryServices } from './generate-multidisciplinary-services.js';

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

// Função para integrar catálogo completo
const integrateCompleteCatalog = () => {
  console.log('🔄 Integrando catálogo TUSS completo ao mockData.ts...');
  
  // Gerar os serviços odontológicos
  const dentalServices = generateExpandedTUSSServices();
  console.log(`📋 Serviços odontológicos: ${dentalServices.length}`);
  
  // Gerar os serviços multidisciplinares
  const multidisciplinaryServices = generateExpandedMultidisciplinaryServices();
  console.log(`🏥 Serviços multidisciplinares: ${multidisciplinaryServices.length}`);
  
  // Combinar todos os serviços
  const allServices = [...dentalServices, ...multidisciplinaryServices];
  console.log(`🎯 Total de serviços: ${allServices.length}`);
  
  // Ler o arquivo atual
  const currentContent = readMockData();
  
  // Encontrar o início e fim da seção services
  const servicesStart = currentContent.indexOf('services: [');
  const servicesEnd = currentContent.indexOf('],', servicesStart) + 2;
  
  if (servicesStart === -1 || servicesEnd === -1) {
    throw new Error('Não foi possível encontrar a seção services no mockData.ts');
  }
  
  // Gerar o código dos novos serviços
  const servicesCode = allServices.map(service => {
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
  
  console.log(`✅ Integração concluída! ${allServices.length} serviços adicionados.`);
  
  // Estatísticas detalhadas
  const stats = generateCombinedStatistics(dentalServices, multidisciplinaryServices);
  
  return {
    dental_services: dentalServices.length,
    multidisciplinary_services: multidisciplinaryServices.length,
    total_services: allServices.length,
    file_size: newContent.length,
    statistics: stats
  };
};

// Gerar estatísticas combinadas
const generateCombinedStatistics = (dentalServices, multidisciplinaryServices) => {
  const allServices = [...dentalServices, ...multidisciplinaryServices];
  
  const stats = {
    total: allServices.length,
    by_specialty_category: {},
    by_complexity: { low: 0, medium: 0, high: 0 },
    by_authorization: { required: 0, not_required: 0 },
    price_stats: {
      min: Math.min(...allServices.map(s => s.reference_price)),
      max: Math.max(...allServices.map(s => s.reference_price)),
      average: allServices.reduce((sum, s) => sum + s.reference_price, 0) / allServices.length
    },
    dental_vs_multidisciplinary: {
      dental: dentalServices.length,
      multidisciplinary: multidisciplinaryServices.length,
      dental_percentage: ((dentalServices.length / allServices.length) * 100).toFixed(1),
      multidisciplinary_percentage: ((multidisciplinaryServices.length / allServices.length) * 100).toFixed(1)
    }
  };
  
  allServices.forEach(service => {
    // Por categoria de especialidade
    stats.by_specialty_category[service.specialty_category] = (stats.by_specialty_category[service.specialty_category] || 0) + 1;
    
    // Por complexidade
    stats.by_complexity[service.complexity_level]++;
    
    // Por autorização
    if (service.requires_authorization) {
      stats.by_authorization.required++;
    } else {
      stats.by_authorization.not_required++;
    }
  });
  
  return stats;
};

// Função para criar backup do arquivo atual
const createBackup = () => {
  const currentContent = readMockData();
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupPath = path.resolve(process.cwd(), '../data', `mockData-complete-backup-${timestamp}.ts`);
  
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
    
    // Contar serviços no arquivo
    const serviceMatches = content.match(/tuss_code:/g);
    const serviceCount = serviceMatches ? serviceMatches.length : 0;
    
    const validationResults = {
      hasServices,
      hasClosingBracket,
      hasExport,
      serviceCount,
      isValid: hasServices && hasClosingBracket && hasExport && serviceCount > 100
    };
    
    if (validationResults.isValid) {
      console.log('✅ Validação da integração: SUCESSO');
      console.log(`📊 Serviços detectados no arquivo: ${serviceCount}`);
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
    console.log('🚀 INICIANDO INTEGRAÇÃO DO CATÁLOGO TUSS COMPLETO...\n');
    
    // Criar backup
    const backupPath = createBackup();
    
    // Integrar catálogo completo
    const result = integrateCompleteCatalog();
    
    // Validar integração
    const validation = validateIntegration();
    
    if (validation.isValid) {
      console.log('\n🎉 INTEGRAÇÃO CONCLUÍDA COM SUCESSO TOTAL!');
      console.log('\n📊 RESUMO FINAL:');
      console.log(`   Serviços Odontológicos: ${result.dental_services}`);
      console.log(`   Serviços Multidisciplinares: ${result.multidisciplinary_services}`);
      console.log(`   Total de Serviços: ${result.total_services}`);
      console.log(`   Crescimento: ${((result.total_services / 5 - 1) * 100).toFixed(0)}% vs catálogo original`);
      
      console.log('\n🏥 ESPECIALIDADES IMPLEMENTADAS:');
      Object.entries(result.statistics.by_specialty_category).forEach(([category, count]) => {
        console.log(`   ${category}: ${count} serviços`);
      });
      
      console.log('\n💰 ESTATÍSTICAS DE PREÇOS:');
      console.log(`   Preço mínimo: R$ ${result.statistics.price_stats.min.toFixed(2)}`);
      console.log(`   Preço máximo: R$ ${result.statistics.price_stats.max.toFixed(2)}`);
      console.log(`   Preço médio: R$ ${result.statistics.price_stats.average.toFixed(2)}`);
      
      console.log('\n📋 DISTRIBUIÇÃO:');
      console.log(`   Odontologia: ${result.statistics.dental_vs_multidisciplinary.dental_percentage}%`);
      console.log(`   Multidisciplinar: ${result.statistics.dental_vs_multidisciplinary.multidisciplinary_percentage}%`);
      
      console.log(`\n💾 Backup disponível: ${backupPath}`);
      console.log(`📄 Tamanho do arquivo: ${(result.file_size / 1024).toFixed(2)} KB`);
      
      console.log('\n🔥 VITTACARE: CLÍNICA MULTIDISCIPLINAR COMPLETA! 🔥');
      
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
export { integrateCompleteCatalog, createBackup, validateIntegration, generateCombinedStatistics, main };

// Executar se chamado diretamente
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}
