// Script para gerar catálogo TUSS expandido
import { createTUSSService, classifyService } from '../templates/service-template.js';
import { SPECIALTY_GROUPS, generateAllServices } from '../templates/specialty-groups.js';

// Gerar todos os serviços com classificação automática
const generateExpandedTUSSServices = () => {
  const expandedServices = [];
  
  Object.entries(SPECIALTY_GROUPS).forEach(([specialtyKey, specialty]) => {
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
      
      expandedServices.push(service);
    });
  });
  
  return expandedServices;
};

// Estatísticas do catálogo expandido
const generateStatistics = (services) => {
  const stats = {
    total: services.length,
    by_category: {},
    by_complexity: { low: 0, medium: 0, high: 0 },
    by_authorization: { required: 0, not_required: 0 },
    price_range: {
      min: Math.min(...services.map(s => s.reference_price)),
      max: Math.max(...services.map(s => s.reference_price)),
      average: services.reduce((sum, s) => sum + s.reference_price, 0) / services.length
    }
  };
  
  services.forEach(service => {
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

// Executar geração
const main = () => {
  console.log('🚀 Gerando catálogo TUSS expandido...');
  
  const services = generateExpandedTUSSServices();
  const stats = generateStatistics(services);
  
  console.log('\n📊 Estatísticas do catálogo expandido:');
  console.log(`Total de serviços: ${stats.total}`);
  console.log('\nPor categoria:');
  Object.entries(stats.by_category).forEach(([category, count]) => {
    console.log(`  ${category}: ${count} serviços`);
  });
  
  console.log('\nPor complexidade:');
  console.log(`  Baixa: ${stats.by_complexity.low}`);
  console.log(`  Média: ${stats.by_complexity.medium}`);
  console.log(`  Alta: ${stats.by_complexity.high}`);
  
  console.log('\nPor autorização:');
  console.log(`  Requer autorização: ${stats.by_authorization.required}`);
  console.log(`  Não requer: ${stats.by_authorization.not_required}`);
  
  console.log('\nFaixa de preços:');
  console.log(`  Mínimo: R$ ${stats.price_range.min.toFixed(2)}`);
  console.log(`  Máximo: R$ ${stats.price_range.max.toFixed(2)}`);
  console.log(`  Média: R$ ${stats.price_range.average.toFixed(2)}`);
  
  return { services, stats };
};

// Exportar para uso em outros scripts
export { generateExpandedTUSSServices, generateStatistics, main };

// Executar se chamado diretamente
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}
