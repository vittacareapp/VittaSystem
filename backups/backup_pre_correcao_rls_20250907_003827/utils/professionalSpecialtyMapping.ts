/**
 * Mapeamento entre tipos de profissionais e especialidades de serviços
 * Baseado na classificação TUSS e conselhos profissionais brasileiros
 */

export interface ProfessionalType {
  value: string;
  label: string;
  council: string;
  serviceCategories: string[];
  specialties: string[];
}

export const PROFESSIONAL_TYPES: Record<string, ProfessionalType> = {
  dentist: {
    value: 'dentist',
    label: 'Dentista',
    council: 'CRO',
    serviceCategories: ['odontologia'],
    specialties: [
      'Ortodontia',
      'Implantodontia', 
      'Endodontia',
      'Periodontia',
      'Prótese',
      'Cirurgia Oral',
      'Dentística',
      'Odontopediatria',
      'Odontologia Geral'
    ]
  },
  doctor: {
    value: 'doctor',
    label: 'Médico',
    council: 'CRM',
    serviceCategories: ['medicina'],
    specialties: [
      'Clínica Geral',
      'Cardiologia',
      'Dermatologia',
      'Ginecologia',
      'Pediatria',
      'Ortopedia',
      'Neurologia',
      'Psiquiatria',
      'Radiologia'
    ]
  },
  physiotherapist: {
    value: 'physiotherapist',
    label: 'Fisioterapeuta',
    council: 'CREFITO',
    serviceCategories: ['fisioterapia'],
    specialties: [
      'Ortopédica',
      'Neurológica',
      'Respiratória',
      'Esportiva',
      'Pediátrica',
      'Geriátrica',
      'Traumato-Ortopédica'
    ]
  },
  psychologist: {
    value: 'psychologist',
    label: 'Psicólogo',
    council: 'CRP',
    serviceCategories: ['psicologia'],
    specialties: [
      'Clínica',
      'Neuropsicologia',
      'Terapia Cognitiva',
      'Psicanálise',
      'Terapia Familiar',
      'Psicologia Infantil'
    ]
  },
  speech_therapist: {
    value: 'speech_therapist',
    label: 'Fonoaudiólogo',
    council: 'CRFa',
    serviceCategories: ['fonoaudiologia'],
    specialties: [
      'Linguagem',
      'Voz',
      'Motricidade Orofacial',
      'Audiologia',
      'Disfagia',
      'Fluência'
    ]
  },
  radiologist: {
    value: 'radiologist',
    label: 'Radiologista',
    council: 'CRM',
    serviceCategories: ['radiologia', 'medicina'],
    specialties: [
      'Radiologia Geral',
      'Tomografia',
      'Ressonância',
      'Ultrassom',
      'Mamografia',
      'Medicina Nuclear'
    ]
  },
  massage_therapist: {
    value: 'massage_therapist',
    label: 'Massoterapeuta',
    council: 'CRMTC',
    serviceCategories: ['fisioterapia'],
    specialties: [
      'Relaxante',
      'Terapêutica',
      'Esportiva',
      'Estética',
      'Drenagem Linfática',
      'Shiatsu'
    ]
  }
};

/**
 * Obter categorias de serviços permitidas para um tipo de profissional
 */
export function getServiceCategoriesForProfessional(professionalType: string): string[] {
  const professional = PROFESSIONAL_TYPES[professionalType];
  return professional ? professional.serviceCategories : [];
}

/**
 * Verificar se um profissional pode executar serviços de uma categoria
 */
export function canProfessionalPerformService(
  professionalType: string, 
  serviceCategory: string
): boolean {
  const allowedCategories = getServiceCategoriesForProfessional(professionalType);
  return allowedCategories.includes(serviceCategory);
}

/**
 * Obter especialidades disponíveis para um tipo de profissional
 */
export function getSpecialtiesForProfessional(professionalType: string): string[] {
  const professional = PROFESSIONAL_TYPES[professionalType];
  return professional ? professional.specialties : [];
}

/**
 * Obter informações completas de um tipo de profissional
 */
export function getProfessionalTypeInfo(professionalType: string): ProfessionalType | null {
  return PROFESSIONAL_TYPES[professionalType] || null;
}

/**
 * Obter todos os tipos de profissionais disponíveis
 */
export function getAllProfessionalTypes(): ProfessionalType[] {
  return Object.values(PROFESSIONAL_TYPES);
}
