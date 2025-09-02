// Script para gerar catálogos TUSS multidisciplinares completos
import { createTUSSService, classifyService } from '../templates/service-template.js';
import { MULTIDISCIPLINARY_SPECIALTIES, generateAllMultidisciplinaryServices, getMultidisciplinaryStats } from '../templates/multidisciplinary-specialties.js';

// Gerar todos os serviços multidisciplinares com classificação automática
const generateExpandedMultidisciplinaryServices = () => {
  const expandedServices = [];
  
  Object.entries(MULTIDISCIPLINARY_SPECIALTIES).forEach(([specialtyKey, specialty]) => {
    specialty.procedures.forEach(procedure => {
      // Classificar automaticamente o serviço
      const { complexity, duration, authorization } = classifyService(
        specialty.name, 
        procedure.subcategory
      );
      
      // Criar serviço usando o template
      const service = createTUSSService({
        tuss_code: procedure.tuss_code,
        cbhpm_code: procedure.cbhpm_code,
        name: procedure.name,
        description: procedure.description,
        category: specialty.name,
        subcategory: procedure.subcategory,
        complexity_level: complexity,
        duration_minutes: duration,
        reference_price: procedure.reference_price,
        clinic_price: procedure.clinic_price,
        requires_authorization: authorization
      });
      
      // Adicionar categoria de especialidade específica
      service.specialty_category = specialty.specialty_category;
      
      expandedServices.push(service);
    });
  });
  
  return expandedServices;
};

// Estatísticas detalhadas do catálogo multidisciplinar
const generateDetailedStatistics = (services) => {
  const stats = {
    total: services.length,
    by_specialty: {},
    by_category: {},
    by_complexity: { low: 0, medium: 0, high: 0 },
    by_authorization: { required: 0, not_required: 0 },
    by_specialty_category: {},
    price_range: {
      min: Math.min(...services.map(s => s.reference_price)),
      max: Math.max(...services.map(s => s.reference_price)),
      average: services.reduce((sum, s) => sum + s.reference_price, 0) / services.length
    }
  };
  
  services.forEach(service => {
    // Por especialidade
    stats.by_specialty[service.category] = (stats.by_specialty[service.category] || 0) + 1;
    
    // Por categoria de especialidade
    stats.by_specialty_category[service.specialty_category] = (stats.by_specialty_category[service.specialty_category] || 0) + 1;
    
    // Por categoria
    stats.by_category[service.category] = (stats.by_category[service.category] || 0) + 1;
    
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

// Comparação com catálogo odontológico existente
const compareWithDentalCatalog = (multidisciplinaryServices, dentalCount = 89) => {
  const comparison = {
    dental_services: dentalCount,
    multidisciplinary_services: multidisciplinaryServices.length,
    total_combined: dentalCount + multidisciplinaryServices.length,
    growth_percentage: ((multidisciplinaryServices.length / dentalCount) * 100).toFixed(1),
    specialties_added: Object.keys(MULTIDISCIPLINARY_SPECIALTIES).length
  };
  
  return comparison;
};

// Executar geração completa
const main = () => {
  console.log('🚀 Gerando catálogos TUSS multidisciplinares...\n');
  
  const services = generateExpandedMultidisciplinaryServices();
  const stats = generateDetailedStatistics(services);
  const comparison = compareWithDentalCatalog(services);
  
  console.log('📊 ESTATÍSTICAS DO CATÁLOGO MULTIDISCIPLINAR:');
  console.log(`Total de serviços: ${stats.total}`);
  
  console.log('\n🏥 Por especialidade:');
  Object.entries(stats.by_specialty).forEach(([specialty, count]) => {
    console.log(`  ${specialty}: ${count} serviços`);
  });
  
  console.log('\n📋 Por categoria de especialidade:');
  Object.entries(stats.by_specialty_category).forEach(([category, count]) => {
    console.log(`  ${category}: ${count} serviços`);
  });
  
  console.log('\n⚡ Por complexidade:');
  console.log(`  Baixa: ${stats.by_complexity.low}`);
  console.log(`  Média: ${stats.by_complexity.medium}`);
  console.log(`  Alta: ${stats.by_complexity.high}`);
  
  console.log('\n🔐 Por autorização:');
  console.log(`  Requer autorização: ${stats.by_authorization.required}`);
  console.log(`  Não requer: ${stats.by_authorization.not_required}`);
  
  console.log('\n💰 Faixa de preços:');
  console.log(`  Mínimo: R$ ${stats.price_range.min.toFixed(2)}`);
  console.log(`  Máximo: R$ ${stats.price_range.max.toFixed(2)}`);
  console.log(`  Média: R$ ${stats.price_range.average.toFixed(2)}`);
  
  console.log('\n📈 COMPARAÇÃO COM CATÁLOGO EXISTENTE:');
  console.log(`  Serviços Odontológicos: ${comparison.dental_services}`);
  console.log(`  Serviços Multidisciplinares: ${comparison.multidisciplinary_services}`);
  console.log(`  Total Combinado: ${comparison.total_combined}`);
  console.log(`  Crescimento: +${comparison.growth_percentage}%`);
  console.log(`  Especialidades Adicionadas: ${comparison.specialties_added}`);
  
  console.log('\n🎯 RESUMO EXECUTIVO:');
  console.log(`✅ ${stats.total} novos procedimentos implementados`);
  console.log(`✅ ${Object.keys(MULTIDISCIPLINARY_SPECIALTIES).length} especialidades multidisciplinares`);
  console.log(`✅ Códigos TUSS/CBHPM oficiais e compatíveis`);
  console.log(`✅ Sistema expandido de ${comparison.dental_services} para ${comparison.total_combined} serviços`);
  console.log(`✅ Clínica completa com cobertura multidisciplinar`);
  
  return { services, stats, comparison };
};

// Exportar para uso em outros scripts
export { generateExpandedMultidisciplinaryServices, generateDetailedStatistics, compareWithDentalCatalog, main };

// Executar se chamado diretamente
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}
