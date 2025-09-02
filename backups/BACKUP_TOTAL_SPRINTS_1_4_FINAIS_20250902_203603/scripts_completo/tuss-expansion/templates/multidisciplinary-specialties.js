// Mapeamento de especialidades multidisciplinares para clínicas completas

export const MULTIDISCIPLINARY_SPECIALTIES = {
  'harmonizacao_orofacial': {
    name: 'Harmonização Orofacial',
    description: 'Procedimentos estéticos e funcionais da face',
    specialty_category: 'harmonizacao_orofacial',
    procedures: [
      {
        tuss_code: '31303044',
        cbhpm_code: '82000187',
        name: 'Harmonização facial com ácido hialurônico',
        description: 'Preenchimento facial com ácido hialurônico para correção de sulcos e volume',
        subcategory: 'Preenchimento facial',
        reference_price: 885.00,
        clinic_price: 1200.00
      },
      {
        tuss_code: '31303052',
        cbhpm_code: '82000195',
        name: 'Aplicação de toxina botulínica',
        description: 'Aplicação de botox para fins estéticos e terapêuticos',
        subcategory: 'Toxina botulínica',
        reference_price: 685.00,
        clinic_price: 900.00
      },
      {
        tuss_code: '31303060',
        cbhpm_code: '82000203',
        name: 'Bichectomia',
        description: 'Remoção cirúrgica da bola de Bichat para afinamento facial',
        subcategory: 'Cirurgia estética',
        reference_price: 1485.00,
        clinic_price: 2000.00
      },
      {
        tuss_code: '31303078',
        cbhpm_code: '82000211',
        name: 'Gengivoplastia estética',
        description: 'Remodelação da gengiva para fins estéticos',
        subcategory: 'Cirurgia estética',
        reference_price: 485.00,
        clinic_price: 650.00
      },
      {
        tuss_code: '31303086',
        cbhpm_code: '82000219',
        name: 'Lifting facial não cirúrgico',
        description: 'Procedimento de rejuvenescimento facial com fios de sustentação',
        subcategory: 'Lifting não cirúrgico',
        reference_price: 1285.00,
        clinic_price: 1700.00
      },
      {
        tuss_code: '31303094',
        cbhpm_code: '82000227',
        name: 'Bioestimulação de colágeno',
        description: 'Estímulo da produção natural de colágeno facial',
        subcategory: 'Bioestimulação',
        reference_price: 785.00,
        clinic_price: 1050.00
      },
      {
        tuss_code: '31303102',
        cbhpm_code: '82000235',
        name: 'Rinomodelação não cirúrgica',
        description: 'Correção do contorno nasal sem cirurgia',
        subcategory: 'Rinomodelação',
        reference_price: 985.00,
        clinic_price: 1300.00
      },
      {
        tuss_code: '31303110',
        cbhpm_code: '82000243',
        name: 'Preenchimento labial',
        description: 'Aumento e definição dos lábios com ácido hialurônico',
        subcategory: 'Preenchimento labial',
        reference_price: 685.00,
        clinic_price: 900.00
      }
    ]
  },

  'radiologia_geral': {
    name: 'Radiologia Geral',
    description: 'Exames de imagem diagnóstica completos',
    specialty_category: 'radiologia',
    procedures: [
      {
        tuss_code: '40201015',
        cbhpm_code: '40201015',
        name: 'Radiografia de tórax (PA e perfil)',
        description: 'Exame radiológico do tórax em duas incidências',
        subcategory: 'Radiografia convencional',
        reference_price: 85.00,
        clinic_price: 120.00
      },
      {
        tuss_code: '40201023',
        cbhpm_code: '40201023',
        name: 'Radiografia de abdome simples',
        description: 'Exame radiológico do abdome sem contraste',
        subcategory: 'Radiografia convencional',
        reference_price: 75.00,
        clinic_price: 105.00
      },
      {
        tuss_code: '40201031',
        cbhpm_code: '40201031',
        name: 'Radiografia de coluna cervical',
        description: 'Exame radiológico da coluna cervical',
        subcategory: 'Radiografia convencional',
        reference_price: 95.00,
        clinic_price: 130.00
      },
      {
        tuss_code: '40201049',
        cbhpm_code: '40201049',
        name: 'Radiografia de coluna lombar',
        description: 'Exame radiológico da coluna lombar',
        subcategory: 'Radiografia convencional',
        reference_price: 95.00,
        clinic_price: 130.00
      },
      {
        tuss_code: '40301012',
        cbhpm_code: '40301012',
        name: 'Ultrassonografia de abdome total',
        description: 'Exame ultrassonográfico completo do abdome',
        subcategory: 'Ultrassonografia',
        reference_price: 185.00,
        clinic_price: 250.00
      },
      {
        tuss_code: '40301020',
        cbhpm_code: '40301020',
        name: 'Ultrassonografia pélvica transvaginal',
        description: 'Exame ultrassonográfico da pelve via transvaginal',
        subcategory: 'Ultrassonografia',
        reference_price: 165.00,
        clinic_price: 220.00
      },
      {
        tuss_code: '40301038',
        cbhpm_code: '40301038',
        name: 'Ultrassonografia obstétrica',
        description: 'Exame ultrassonográfico durante a gravidez',
        subcategory: 'Ultrassonografia',
        reference_price: 185.00,
        clinic_price: 250.00
      },
      {
        tuss_code: '40301046',
        cbhpm_code: '40301046',
        name: 'Ultrassonografia de tireoide',
        description: 'Exame ultrassonográfico da glândula tireoide',
        subcategory: 'Ultrassonografia',
        reference_price: 145.00,
        clinic_price: 195.00
      },
      {
        tuss_code: '40401018',
        cbhpm_code: '40401018',
        name: 'Tomografia computadorizada de crânio',
        description: 'Exame tomográfico do crânio sem contraste',
        subcategory: 'Tomografia computadorizada',
        reference_price: 385.00,
        clinic_price: 520.00
      },
      {
        tuss_code: '40401026',
        cbhpm_code: '40401026',
        name: 'Tomografia computadorizada de tórax',
        description: 'Exame tomográfico do tórax sem contraste',
        subcategory: 'Tomografia computadorizada',
        reference_price: 385.00,
        clinic_price: 520.00
      },
      {
        tuss_code: '40401034',
        cbhpm_code: '40401034',
        name: 'Tomografia computadorizada de abdome',
        description: 'Exame tomográfico do abdome sem contraste',
        subcategory: 'Tomografia computadorizada',
        reference_price: 385.00,
        clinic_price: 520.00
      },
      {
        tuss_code: '40501014',
        cbhpm_code: '40501014',
        name: 'Ressonância magnética de crânio',
        description: 'Exame de ressonância magnética do crânio',
        subcategory: 'Ressonância magnética',
        reference_price: 685.00,
        clinic_price: 900.00
      },
      {
        tuss_code: '40501022',
        cbhpm_code: '40501022',
        name: 'Ressonância magnética de coluna',
        description: 'Exame de ressonância magnética da coluna vertebral',
        subcategory: 'Ressonância magnética',
        reference_price: 685.00,
        clinic_price: 900.00
      }
    ]
  },

  'psicologia_clinica': {
    name: 'Psicologia Clínica',
    description: 'Atendimentos psicológicos e psicoterapia',
    specialty_category: 'psicologia',
    procedures: [
      {
        tuss_code: '30701010',
        cbhpm_code: '90791',
        name: 'Avaliação psicológica inicial',
        description: 'Primeira consulta psicológica com anamnese e avaliação',
        subcategory: 'Avaliação psicológica',
        reference_price: 185.00,
        clinic_price: 250.00
      },
      {
        tuss_code: '30701028',
        cbhpm_code: '90832',
        name: 'Psicoterapia individual - 30 minutos',
        description: 'Sessão de psicoterapia individual com duração de 30 minutos',
        subcategory: 'Psicoterapia individual',
        reference_price: 145.00,
        clinic_price: 195.00
      },
      {
        tuss_code: '30701036',
        cbhpm_code: '90834',
        name: 'Psicoterapia individual - 45 minutos',
        description: 'Sessão de psicoterapia individual com duração de 45 minutos',
        subcategory: 'Psicoterapia individual',
        reference_price: 185.00,
        clinic_price: 250.00
      },
      {
        tuss_code: '30701044',
        cbhpm_code: '90837',
        name: 'Psicoterapia individual - 60 minutos',
        description: 'Sessão de psicoterapia individual com duração de 60 minutos',
        subcategory: 'Psicoterapia individual',
        reference_price: 225.00,
        clinic_price: 300.00
      },
      {
        tuss_code: '30701052',
        cbhpm_code: '90846',
        name: 'Terapia familiar sem o paciente',
        description: 'Sessão de terapia familiar sem a presença do paciente',
        subcategory: 'Terapia familiar',
        reference_price: 185.00,
        clinic_price: 250.00
      },
      {
        tuss_code: '30701060',
        cbhpm_code: '90847',
        name: 'Terapia familiar com o paciente',
        description: 'Sessão de terapia familiar com a presença do paciente',
        subcategory: 'Terapia familiar',
        reference_price: 225.00,
        clinic_price: 300.00
      },
      {
        tuss_code: '30701078',
        cbhpm_code: '90853',
        name: 'Psicoterapia em grupo',
        description: 'Sessão de psicoterapia em grupo com múltiplos pacientes',
        subcategory: 'Psicoterapia em grupo',
        reference_price: 85.00,
        clinic_price: 120.00
      },
      {
        tuss_code: '30701086',
        cbhpm_code: '90839',
        name: 'Intervenção psicológica de crise - 60 minutos',
        description: 'Atendimento psicológico de emergência/crise',
        subcategory: 'Intervenção de crise',
        reference_price: 285.00,
        clinic_price: 380.00
      },
      {
        tuss_code: '30701094',
        cbhpm_code: '96116',
        name: 'Teste psicológico padronizado',
        description: 'Aplicação de teste psicológico padronizado',
        subcategory: 'Avaliação psicológica',
        reference_price: 185.00,
        clinic_price: 250.00
      },
      {
        tuss_code: '30701102',
        cbhpm_code: '90785',
        name: 'Terapia cognitivo-comportamental',
        description: 'Sessão especializada em terapia cognitivo-comportamental',
        subcategory: 'TCC',
        reference_price: 225.00,
        clinic_price: 300.00
      },
      {
        tuss_code: '30701110',
        cbhpm_code: '90901',
        name: 'Orientação de pais',
        description: 'Sessão de orientação psicológica para pais',
        subcategory: 'Orientação familiar',
        reference_price: 165.00,
        clinic_price: 220.00
      }
    ]
  },

  'fonoaudiologia': {
    name: 'Fonoaudiologia',
    description: 'Tratamentos da comunicação, fala, linguagem e deglutição',
    specialty_category: 'fonoaudiologia',
    procedures: [
      {
        tuss_code: '30801016',
        cbhpm_code: 'F06Z9ZZ',
        name: 'Avaliação fonoaudiológica completa',
        description: 'Avaliação completa da comunicação, fala, linguagem e deglutição',
        subcategory: 'Avaliação fonoaudiológica',
        reference_price: 185.00,
        clinic_price: 250.00
      },
      {
        tuss_code: '30801024',
        cbhpm_code: '92507',
        name: 'Terapia fonoaudiológica individual',
        description: 'Sessão individual de terapia fonoaudiológica',
        subcategory: 'Terapia individual',
        reference_price: 125.00,
        clinic_price: 170.00
      },
      {
        tuss_code: '30801032',
        cbhpm_code: '92508',
        name: 'Terapia de linguagem',
        description: 'Tratamento específico para distúrbios de linguagem',
        subcategory: 'Terapia de linguagem',
        reference_price: 145.00,
        clinic_price: 195.00
      },
      {
        tuss_code: '30801040',
        cbhpm_code: '92526',
        name: 'Terapia de deglutição',
        description: 'Tratamento para distúrbios da deglutição',
        subcategory: 'Terapia de deglutição',
        reference_price: 165.00,
        clinic_price: 220.00
      },
      {
        tuss_code: '30801058',
        cbhpm_code: '92610',
        name: 'Avaliação da deglutição',
        description: 'Avaliação específica da função de deglutição',
        subcategory: 'Avaliação especializada',
        reference_price: 145.00,
        clinic_price: 195.00
      },
      {
        tuss_code: '30801066',
        cbhpm_code: '92611',
        name: 'Terapia miofuncional orofacial',
        description: 'Tratamento da musculatura orofacial',
        subcategory: 'Terapia miofuncional',
        reference_price: 145.00,
        clinic_price: 195.00
      },
      {
        tuss_code: '30801074',
        cbhpm_code: '92620',
        name: 'Avaliação audiológica básica',
        description: 'Avaliação básica da audição',
        subcategory: 'Audiologia',
        reference_price: 125.00,
        clinic_price: 170.00
      },
      {
        tuss_code: '30801082',
        cbhpm_code: '92625',
        name: 'Terapia vocal',
        description: 'Tratamento para distúrbios da voz',
        subcategory: 'Terapia vocal',
        reference_price: 145.00,
        clinic_price: 195.00
      },
      {
        tuss_code: '30801090',
        cbhpm_code: '92630',
        name: 'Terapia de fluência',
        description: 'Tratamento para gagueira e distúrbios de fluência',
        subcategory: 'Terapia de fluência',
        reference_price: 145.00,
        clinic_price: 195.00
      },
      {
        tuss_code: '30801108',
        cbhpm_code: '92633',
        name: 'Terapia fonoaudiológica em grupo',
        description: 'Sessão de terapia fonoaudiológica em grupo',
        subcategory: 'Terapia em grupo',
        reference_price: 85.00,
        clinic_price: 120.00
      }
    ]
  },

  'massoterapia': {
    name: 'Massoterapia',
    description: 'Terapias manuais e técnicas de massagem',
    specialty_category: 'massoterapia',
    procedures: [
      {
        tuss_code: '30901014',
        cbhpm_code: '97140',
        name: 'Massagem terapêutica relaxante',
        description: 'Massagem corporal para relaxamento e bem-estar',
        subcategory: 'Massagem relaxante',
        reference_price: 125.00,
        clinic_price: 170.00
      },
      {
        tuss_code: '30901022',
        cbhpm_code: '97124',
        name: 'Massagem desportiva',
        description: 'Massagem específica para atletas e atividade física',
        subcategory: 'Massagem desportiva',
        reference_price: 145.00,
        clinic_price: 195.00
      },
      {
        tuss_code: '30901030',
        cbhpm_code: '97112',
        name: 'Drenagem linfática manual',
        description: 'Técnica manual para drenagem do sistema linfático',
        subcategory: 'Drenagem linfática',
        reference_price: 165.00,
        clinic_price: 220.00
      },
      {
        tuss_code: '30901048',
        cbhpm_code: '97110',
        name: 'Massagem modeladora',
        description: 'Massagem para modelagem corporal e redução de medidas',
        subcategory: 'Massagem modeladora',
        reference_price: 145.00,
        clinic_price: 195.00
      },
      {
        tuss_code: '30901056',
        cbhpm_code: '97113',
        name: 'Massagem com pedras quentes',
        description: 'Massagem terapêutica utilizando pedras aquecidas',
        subcategory: 'Massagem com pedras',
        reference_price: 185.00,
        clinic_price: 250.00
      },
      {
        tuss_code: '30901064',
        cbhpm_code: '97116',
        name: 'Reflexologia podal',
        description: 'Massagem terapêutica nos pés baseada em pontos reflexos',
        subcategory: 'Reflexologia',
        reference_price: 125.00,
        clinic_price: 170.00
      },
      {
        tuss_code: '30901072',
        cbhpm_code: '97118',
        name: 'Massagem cervical e facial',
        description: 'Massagem específica para região cervical e facial',
        subcategory: 'Massagem cervical',
        reference_price: 105.00,
        clinic_price: 145.00
      },
      {
        tuss_code: '30901080',
        cbhpm_code: '97122',
        name: 'Liberação miofascial',
        description: 'Técnica manual para liberação de tensões miofasciais',
        subcategory: 'Liberação miofascial',
        reference_price: 165.00,
        clinic_price: 220.00
      },
      {
        tuss_code: '30901098',
        cbhpm_code: '97126',
        name: 'Massagem pré-natal',
        description: 'Massagem específica para gestantes',
        subcategory: 'Massagem pré-natal',
        reference_price: 145.00,
        clinic_price: 195.00
      },
      {
        tuss_code: '30901106',
        cbhpm_code: '97128',
        name: 'Quick massage (15 minutos)',
        description: 'Massagem rápida focada em pontos de tensão',
        subcategory: 'Quick massage',
        reference_price: 65.00,
        clinic_price: 90.00
      }
    ]
  }
};

// Função para gerar todos os serviços das especialidades multidisciplinares
export const generateAllMultidisciplinaryServices = () => {
  const allServices = [];
  
  Object.entries(MULTIDISCIPLINARY_SPECIALTIES).forEach(([key, specialty]) => {
    specialty.procedures.forEach(procedure => {
      allServices.push({
        ...procedure,
        category: specialty.name,
        specialty_group: key,
        specialty_category: specialty.specialty_category
      });
    });
  });
  
  return allServices;
};

// Estatísticas por especialidade
export const getMultidisciplinaryStats = () => {
  const stats = {
    total_specialties: Object.keys(MULTIDISCIPLINARY_SPECIALTIES).length,
    procedures_by_specialty: {},
    total_procedures: 0
  };
  
  Object.entries(MULTIDISCIPLINARY_SPECIALTIES).forEach(([key, specialty]) => {
    const procedureCount = specialty.procedures.length;
    stats.procedures_by_specialty[specialty.name] = procedureCount;
    stats.total_procedures += procedureCount;
  });
  
  return stats;
};
