// Template para serviços TUSS expandidos
import { v4 as uuidv4 } from 'uuid';

const TENANT_ID = '11111111-1111-1111-1111-111111111111';

// Template base para novos serviços TUSS
export const createTUSSService = ({
  tuss_code,
  cbhpm_code,
  name,
  description,
  category,
  subcategory,
  complexity_level,
  duration_minutes,
  reference_price,
  clinic_price,
  requires_authorization = false
}) => ({
  id: uuidv4(),
  tenant_id: null, // Serviço oficial
  tuss_code,
  cbhpm_code,
  name,
  description,
  category,
  subcategory,
  specialty_category: 'odontologia', // SEMPRE odontologia
  complexity_level,
  duration_minutes,
  reference_price,
  clinic_price,
  requires_authorization,
  is_official: true, // SEMPRE true para serviços oficiais
  active: true,
  created_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-01T00:00:00Z'
});

// Critérios de classificação automática
export const CLASSIFICATION_CRITERIA = {
  complexity_level: {
    'low': ['Consultas', 'Prevenção', 'Radiografias'],
    'medium': ['Dentística', 'Endodontia simples', 'Periodontia básica'],
    'high': ['Cirurgia Oral', 'Implantes', 'Próteses', 'Endodontia complexa']
  },
  
  requires_authorization: {
    true: ['Implantes', 'Cirurgias complexas', 'Ortodontia', 'Próteses'],
    false: ['Consultas', 'Prevenção', 'Restaurações', 'Radiografias']
  },
  
  duration_minutes: {
    30: ['Consultas simples', 'Aplicação flúor', 'Radiografias'],
    60: ['Consultas completas', 'Limpeza', 'Restaurações simples'],
    90: ['Restaurações complexas', 'Endodontia simples'],
    120: ['Cirurgias', 'Endodontia complexa', 'Periodontia'],
    150: ['Implantes', 'Próteses', 'Cirurgias complexas']
  }
};

// Função para classificar automaticamente um serviço
export const classifyService = (category, subcategory) => {
  let complexity = 'medium';
  let duration = 60;
  let authorization = false;

  // Determinar complexidade
  for (const [level, categories] of Object.entries(CLASSIFICATION_CRITERIA.complexity_level)) {
    if (categories.some(cat => category.includes(cat) || subcategory.includes(cat))) {
      complexity = level;
      break;
    }
  }

  // Determinar autorização
  for (const [required, categories] of Object.entries(CLASSIFICATION_CRITERIA.requires_authorization)) {
    if (categories.some(cat => category.includes(cat) || subcategory.includes(cat))) {
      authorization = required === 'true';
      break;
    }
  }

  // Determinar duração
  for (const [minutes, categories] of Object.entries(CLASSIFICATION_CRITERIA.duration_minutes)) {
    if (categories.some(cat => category.includes(cat) || subcategory.includes(cat))) {
      duration = parseInt(minutes);
      break;
    }
  }

  return { complexity, duration, authorization };
};
