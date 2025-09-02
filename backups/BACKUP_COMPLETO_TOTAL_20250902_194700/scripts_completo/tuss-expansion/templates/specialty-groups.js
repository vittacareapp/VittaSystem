// Mapeamento de especialidades odontológicas e seus procedimentos

export const SPECIALTY_GROUPS = {
  'consultas': {
    name: 'Consultas',
    description: 'Consultas odontológicas diversas',
    procedures: [
      {
        tuss_code: '31101012',
        cbhpm_code: '81000030',
        name: 'Consulta odontológica inicial',
        description: 'Primeira consulta odontológica com anamnese completa, exame clínico e plano de tratamento',
        subcategory: 'Consulta inicial',
        reference_price: 85.00,
        clinic_price: 120.00
      },
      {
        tuss_code: '31101020',
        cbhpm_code: '81000048',
        name: 'Consulta odontológica de retorno',
        description: 'Consulta de acompanhamento e reavaliação do tratamento em andamento',
        subcategory: 'Consulta retorno',
        reference_price: 65.00,
        clinic_price: 90.00
      },
      {
        tuss_code: '31101039',
        cbhpm_code: '81000056',
        name: 'Consulta odontológica de urgência',
        description: 'Atendimento de urgência para dor, trauma ou infecção odontológica',
        subcategory: 'Urgência',
        reference_price: 95.00,
        clinic_price: 130.00
      },
      {
        tuss_code: '31101047',
        cbhpm_code: '81000064',
        name: 'Consulta odontológica para segunda opinião',
        description: 'Avaliação para segunda opinião sobre diagnóstico ou plano de tratamento',
        subcategory: 'Segunda opinião',
        reference_price: 100.00,
        clinic_price: 140.00
      },
      {
        tuss_code: '31101055',
        cbhpm_code: '81000072',
        name: 'Consulta odontológica domiciliar',
        description: 'Atendimento odontológico em domicílio para pacientes com mobilidade reduzida',
        subcategory: 'Domiciliar',
        reference_price: 150.00,
        clinic_price: 200.00
      }
    ]
  },

  'prevencao': {
    name: 'Prevenção',
    description: 'Procedimentos preventivos e de profilaxia',
    procedures: [
      {
        tuss_code: '31201010',
        cbhpm_code: '82000010',
        name: 'Profilaxia (limpeza dentária)',
        description: 'Remoção de placa bacteriana e tártaro com polimento dental',
        subcategory: 'Limpeza',
        reference_price: 80.00,
        clinic_price: 110.00
      },
      {
        tuss_code: '31201028',
        cbhpm_code: '82000028',
        name: 'Aplicação tópica de flúor',
        description: 'Aplicação de flúor gel ou verniz para prevenção de cáries',
        subcategory: 'Aplicação flúor',
        reference_price: 45.00,
        clinic_price: 65.00
      },
      {
        tuss_code: '31201036',
        cbhpm_code: '82000036',
        name: 'Selamento de sulcos e fissuras',
        description: 'Aplicação de selante resinoso para prevenção de cáries',
        subcategory: 'Selantes',
        reference_price: 55.00,
        clinic_price: 80.00
      },
      {
        tuss_code: '31201044',
        cbhpm_code: '82000044',
        name: 'Orientação de higiene oral',
        description: 'Instrução personalizada de técnicas de escovação e uso do fio dental',
        subcategory: 'Orientação',
        reference_price: 35.00,
        clinic_price: 50.00
      },
      {
        tuss_code: '31201052',
        cbhpm_code: '82000052',
        name: 'Controle de placa bacteriana',
        description: 'Sessão de controle e remoção de placa bacteriana',
        subcategory: 'Controle placa',
        reference_price: 40.00,
        clinic_price: 60.00
      }
    ]
  },

  'diagnostico': {
    name: 'Diagnóstico',
    description: 'Exames e procedimentos diagnósticos',
    procedures: [
      {
        tuss_code: '31401010',
        cbhpm_code: '84000010',
        name: 'Radiografia periapical',
        description: 'Radiografia de um ou dois dentes e estruturas adjacentes',
        subcategory: 'Radiografia',
        reference_price: 25.00,
        clinic_price: 35.00
      },
      {
        tuss_code: '31401028',
        cbhpm_code: '84000028',
        name: 'Radiografia panorâmica',
        description: 'Radiografia de toda a arcada dentária e estruturas adjacentes',
        subcategory: 'Radiografia',
        reference_price: 85.00,
        clinic_price: 120.00
      },
      {
        tuss_code: '31401036',
        cbhpm_code: '84000036',
        name: 'Radiografia oclusal',
        description: 'Radiografia da região oclusal para avaliação de lesões',
        subcategory: 'Radiografia',
        reference_price: 30.00,
        clinic_price: 45.00
      },
      {
        tuss_code: '31401044',
        cbhpm_code: '84000044',
        name: 'Tomografia computadorizada odontológica',
        description: 'Exame tomográfico para diagnóstico preciso de estruturas orais',
        subcategory: 'Tomografia',
        reference_price: 280.00,
        clinic_price: 380.00
      },
      {
        tuss_code: '31401052',
        cbhpm_code: '84000052',
        name: 'Biópsia de lesão oral',
        description: 'Coleta de material para análise histopatológica',
        subcategory: 'Biópsia',
        reference_price: 180.00,
        clinic_price: 250.00
      }
    ]
  },

  'dentistica': {
    name: 'Dentística',
    description: 'Restaurações e tratamentos estéticos',
    procedures: [
      {
        tuss_code: '31301052',
        cbhpm_code: '82000057',
        name: 'Restauração de resina composta - uma face',
        description: 'Restauração dentária com resina composta em uma face do dente',
        subcategory: 'Restaurações diretas',
        reference_price: 120.00,
        clinic_price: 160.00
      },
      {
        tuss_code: '31301060',
        cbhpm_code: '82000065',
        name: 'Restauração de resina composta - duas faces',
        description: 'Restauração dentária com resina composta em duas faces do dente',
        subcategory: 'Restaurações diretas',
        reference_price: 180.00,
        clinic_price: 240.00
      },
      {
        tuss_code: '31301078',
        cbhpm_code: '82000073',
        name: 'Restauração de resina composta - três faces',
        description: 'Restauração dentária com resina composta em três faces do dente',
        subcategory: 'Restaurações diretas',
        reference_price: 240.00,
        clinic_price: 320.00
      },
      {
        tuss_code: '31301086',
        cbhpm_code: '82000081',
        name: 'Restauração de resina composta - quatro faces',
        description: 'Restauração dentária com resina composta em quatro faces do dente',
        subcategory: 'Restaurações diretas',
        reference_price: 300.00,
        clinic_price: 400.00
      },
      {
        tuss_code: '31301094',
        cbhpm_code: '82000099',
        name: 'Restauração de resina composta - cinco faces',
        description: 'Restauração dentária com resina composta em cinco faces do dente',
        subcategory: 'Restaurações diretas',
        reference_price: 395.00,
        clinic_price: 520.00
      },
      {
        tuss_code: '31302010',
        cbhpm_code: '82000107',
        name: 'Inlay/onlay em resina composta',
        description: 'Restauração indireta em resina composta confeccionada em laboratório',
        subcategory: 'Restaurações indiretas',
        reference_price: 580.00,
        clinic_price: 780.00
      },
      {
        tuss_code: '31302028',
        cbhpm_code: '82000115',
        name: 'Faceta em resina composta',
        description: 'Faceta estética em resina composta para dentes anteriores',
        subcategory: 'Estética',
        reference_price: 650.00,
        clinic_price: 850.00
      },
      {
        tuss_code: '31303010',
        cbhpm_code: '82000123',
        name: 'Clareamento dental em consultório',
        description: 'Clareamento dental com gel de peróxido de hidrogênio',
        subcategory: 'Estética',
        reference_price: 480.00,
        clinic_price: 650.00
      },
      {
        tuss_code: '31303028',
        cbhpm_code: '82000131',
        name: 'Clareamento dental caseiro',
        description: 'Clareamento dental com moldeira e gel para uso domiciliar',
        subcategory: 'Estética',
        reference_price: 320.00,
        clinic_price: 450.00
      },
      {
        tuss_code: '31303036',
        cbhpm_code: '82000139',
        name: 'Microabrasão do esmalte',
        description: 'Remoção de manchas superficiais do esmalte dental',
        subcategory: 'Estética',
        reference_price: 180.00,
        clinic_price: 250.00
      },
      {
        tuss_code: '31301110',
        cbhpm_code: '82000147',
        name: 'Restauração com ionômero de vidro',
        description: 'Restauração dentária com cimento de ionômero de vidro',
        subcategory: 'Restaurações diretas',
        reference_price: 95.00,
        clinic_price: 130.00
      },
      {
        tuss_code: '31301128',
        cbhpm_code: '82000155',
        name: 'Restauração com amálgama - uma face',
        description: 'Restauração dentária com amálgama de prata em uma face',
        subcategory: 'Restaurações diretas',
        reference_price: 85.00,
        clinic_price: 120.00
      },
      {
        tuss_code: '31301136',
        cbhpm_code: '82000163',
        name: 'Restauração com amálgama - duas faces',
        description: 'Restauração dentária com amálgama de prata em duas faces',
        subcategory: 'Restaurações diretas',
        reference_price: 120.00,
        clinic_price: 160.00
      },
      {
        tuss_code: '31302036',
        cbhpm_code: '82000171',
        name: 'Faceta em porcelana',
        description: 'Faceta estética em porcelana para dentes anteriores',
        subcategory: 'Estética',
        reference_price: 1200.00,
        clinic_price: 1600.00
      }
    ]
  },

  'endodontia': {
    name: 'Endodontia',
    description: 'Tratamentos de canal e procedimentos endodônticos',
    procedures: [
      {
        tuss_code: '31501032',
        cbhpm_code: '83000037',
        name: 'Tratamento endodôntico em dente anterior',
        description: 'Tratamento de canal em dente incisivo ou canino',
        subcategory: 'Tratamento de canal',
        reference_price: 485.00,
        clinic_price: 650.00
      },
      {
        tuss_code: '31501040',
        cbhpm_code: '83000045',
        name: 'Tratamento endodôntico em pré-molar',
        description: 'Tratamento de canal em dente pré-molar (um ou dois canais)',
        subcategory: 'Tratamento de canal',
        reference_price: 685.00,
        clinic_price: 900.00
      },
      {
        tuss_code: '31501058',
        cbhpm_code: '83000053',
        name: 'Tratamento endodôntico em molar',
        description: 'Tratamento de canal em dente molar (três ou mais canais)',
        subcategory: 'Tratamento de canal',
        reference_price: 885.00,
        clinic_price: 1200.00
      },
      {
        tuss_code: '31502010',
        cbhpm_code: '83000061',
        name: 'Retratamento endodôntico',
        description: 'Retratamento de canal em dente com tratamento anterior',
        subcategory: 'Retratamento',
        reference_price: 680.00,
        clinic_price: 920.00
      },
      {
        tuss_code: '31503018',
        cbhpm_code: '83000079',
        name: 'Apicectomia',
        description: 'Cirurgia endodôntica para remoção do ápice radicular',
        subcategory: 'Cirurgia endodôntica',
        reference_price: 485.00,
        clinic_price: 650.00
      },
      {
        tuss_code: '31504016',
        cbhpm_code: '83000087',
        name: 'Pulpotomia',
        description: 'Remoção parcial da polpa dental em dentes decíduos',
        subcategory: 'Pulpoterapia',
        reference_price: 185.00,
        clinic_price: 250.00
      },
      {
        tuss_code: '31504024',
        cbhpm_code: '83000095',
        name: 'Pulpectomia',
        description: 'Remoção total da polpa dental em dentes decíduos',
        subcategory: 'Pulpoterapia',
        reference_price: 285.00,
        clinic_price: 380.00
      },
      {
        tuss_code: '31505012',
        cbhpm_code: '83000103',
        name: 'Capeamento pulpar direto',
        description: 'Proteção da polpa exposta com material biocompatível',
        subcategory: 'Proteção pulpar',
        reference_price: 145.00,
        clinic_price: 195.00
      },
      {
        tuss_code: '31505020',
        cbhpm_code: '83000111',
        name: 'Capeamento pulpar indireto',
        description: 'Proteção da polpa próxima à exposição',
        subcategory: 'Proteção pulpar',
        reference_price: 125.00,
        clinic_price: 170.00
      }
    ]
  },

  'periodontia': {
    name: 'Periodontia',
    description: 'Tratamentos de gengiva e estruturas de suporte',
    procedures: [
      {
        tuss_code: '31601014',
        cbhpm_code: '85000014',
        name: 'Raspagem e alisamento radicular por quadrante',
        description: 'Limpeza profunda das raízes dentárias para tratamento de gengivite',
        subcategory: 'Raspagem',
        reference_price: 185.00,
        clinic_price: 250.00
      },
      {
        tuss_code: '31602012',
        cbhpm_code: '85000022',
        name: 'Gengivectomia',
        description: 'Remoção cirúrgica de tecido gengival excessivo',
        subcategory: 'Cirurgia periodontal',
        reference_price: 285.00,
        clinic_price: 380.00
      },
      {
        tuss_code: '31603010',
        cbhpm_code: '85000030',
        name: 'Retalho periodontal',
        description: 'Cirurgia periodontal para acesso às raízes dentárias',
        subcategory: 'Cirurgia periodontal',
        reference_price: 485.00,
        clinic_price: 650.00
      },
      {
        tuss_code: '31604018',
        cbhpm_code: '85000048',
        name: 'Enxerto gengival livre',
        description: 'Enxerto de gengiva para cobertura de recessões gengivais',
        subcategory: 'Enxertos',
        reference_price: 685.00,
        clinic_price: 900.00
      },
      {
        tuss_code: '31605016',
        cbhpm_code: '85000056',
        name: 'Regeneração tecidual guiada',
        description: 'Técnica para regeneração de osso e ligamento periodontal',
        subcategory: 'Regeneração',
        reference_price: 885.00,
        clinic_price: 1200.00
      },
      {
        tuss_code: '31606014',
        cbhpm_code: '85000064',
        name: 'Cirurgia para aumento de coroa clínica',
        description: 'Cirurgia para exposição de maior área da coroa dental',
        subcategory: 'Cirurgia periodontal',
        reference_price: 385.00,
        clinic_price: 520.00
      },
      {
        tuss_code: '31607012',
        cbhpm_code: '85000072',
        name: 'Tratamento de pericoronarite',
        description: 'Tratamento de inflamação ao redor de dente em erupção',
        subcategory: 'Tratamento periodontal',
        reference_price: 185.00,
        clinic_price: 250.00
      },
      {
        tuss_code: '31608010',
        cbhpm_code: '85000080',
        name: 'Curetagem subgengival',
        description: 'Limpeza profunda do espaço subgengival',
        subcategory: 'Raspagem',
        reference_price: 145.00,
        clinic_price: 195.00
      }
    ]
  },

  'cirurgia_oral': {
    name: 'Cirurgia Oral',
    description: 'Cirurgias e extrações dentárias',
    procedures: [
      {
        tuss_code: '31701016',
        cbhpm_code: '84000017',
        name: 'Exodontia de dente erupcionado',
        description: 'Extração simples de dente totalmente erupcionado',
        subcategory: 'Exodontia simples',
        reference_price: 85.00,
        clinic_price: 120.00
      },
      {
        tuss_code: '31701024',
        cbhpm_code: '84000025',
        name: 'Exodontia de dente semi-incluso',
        description: 'Extração de dente parcialmente coberto por gengiva',
        subcategory: 'Exodontia complexa',
        reference_price: 185.00,
        clinic_price: 250.00
      },
      {
        tuss_code: '31701032',
        cbhpm_code: '84000033',
        name: 'Exodontia de dente incluso',
        description: 'Extração cirúrgica de dente totalmente incluso',
        subcategory: 'Exodontia complexa',
        reference_price: 285.00,
        clinic_price: 380.00
      },
      {
        tuss_code: '31701040',
        cbhpm_code: '84000041',
        name: 'Exodontia de dente incluso/impactado',
        description: 'Extração cirúrgica de dente incluso ou impactado',
        subcategory: 'Exodontia complexa',
        reference_price: 485.00,
        clinic_price: 650.00
      },
      {
        tuss_code: '31702018',
        cbhpm_code: '84000059',
        name: 'Remoção de cisto odontogênico',
        description: 'Cirurgia para remoção de cisto na região oral',
        subcategory: 'Cirurgia oral',
        reference_price: 685.00,
        clinic_price: 900.00
      },
      {
        tuss_code: '31703016',
        cbhpm_code: '84000067',
        name: 'Frenectomia labial',
        description: 'Cirurgia para correção de freio labial',
        subcategory: 'Cirurgia oral',
        reference_price: 285.00,
        clinic_price: 380.00
      },
      {
        tuss_code: '31704014',
        cbhpm_code: '84000075',
        name: 'Implante dentário unitário',
        description: 'Colocação cirúrgica de implante dentário',
        subcategory: 'Implantodontia',
        reference_price: 1485.00,
        clinic_price: 2000.00
      }
    ]
  },

  'protese': {
    name: 'Prótese',
    description: 'Próteses fixas, removíveis e totais',
    procedures: [
      {
        tuss_code: '31901016',
        cbhpm_code: '86000017',
        name: 'Coroa total metálica',
        description: 'Coroa protética confeccionada em metal',
        subcategory: 'Próteses fixas',
        reference_price: 485.00,
        clinic_price: 650.00
      },
      {
        tuss_code: '31901024',
        cbhpm_code: '86000025',
        name: 'Coroa metalocerâmica',
        description: 'Coroa protética em metal recoberta por cerâmica',
        subcategory: 'Próteses fixas',
        reference_price: 685.00,
        clinic_price: 900.00
      },
      {
        tuss_code: '31901032',
        cbhpm_code: '86000033',
        name: 'Coroa total cerâmica',
        description: 'Coroa protética confeccionada inteiramente em cerâmica',
        subcategory: 'Próteses fixas',
        reference_price: 885.00,
        clinic_price: 1200.00
      },
      {
        tuss_code: '31901040',
        cbhpm_code: '86000041',
        name: 'Ponte fixa de três elementos',
        description: 'Prótese fixa substituindo um dente com dois pilares',
        subcategory: 'Próteses fixas',
        reference_price: 1485.00,
        clinic_price: 2000.00
      },
      {
        tuss_code: '31901058',
        cbhpm_code: '86000059',
        name: 'Prótese parcial removível',
        description: 'Prótese removível para substituição de múltiplos dentes',
        subcategory: 'Próteses removíveis',
        reference_price: 885.00,
        clinic_price: 1200.00
      },
      {
        tuss_code: '31901064',
        cbhpm_code: '86000069',
        name: 'Prótese total',
        description: 'Confecção de prótese total (dentadura)',
        subcategory: 'Próteses totais',
        reference_price: 1485.00,
        clinic_price: 2000.00
      }
    ]
  },

  'ortodontia': {
    name: 'Ortodontia',
    description: 'Aparelhos ortodônticos e tratamentos de má oclusão',
    procedures: [
      {
        tuss_code: '31801012',
        cbhpm_code: '87000012',
        name: 'Aparelho ortodôntico fixo',
        description: 'Instalação de aparelho ortodôntico fixo convencional',
        subcategory: 'Aparelhos fixos',
        reference_price: 1885.00,
        clinic_price: 2500.00
      },
      {
        tuss_code: '31801020',
        cbhpm_code: '87000020',
        name: 'Aparelho ortodôntico removível',
        description: 'Confecção e instalação de aparelho ortodôntico removível',
        subcategory: 'Aparelhos móveis',
        reference_price: 885.00,
        clinic_price: 1200.00
      },
      {
        tuss_code: '31801038',
        cbhpm_code: '87000038',
        name: 'Contenção ortodôntica',
        description: 'Confecção de contenção pós-tratamento ortodôntico',
        subcategory: 'Contenções',
        reference_price: 485.00,
        clinic_price: 650.00
      },
      {
        tuss_code: '31801046',
        cbhpm_code: '87000046',
        name: 'Expansor palatino',
        description: 'Aparelho para expansão do palato em crianças',
        subcategory: 'Aparelhos ortopédicos',
        reference_price: 685.00,
        clinic_price: 900.00
      }
    ]
  },

  'odontopediatria': {
    name: 'Odontopediatria',
    description: 'Tratamentos odontológicos em crianças',
    procedures: [
      {
        tuss_code: '31101063',
        cbhpm_code: '81000080',
        name: 'Consulta odontopediátrica',
        description: 'Consulta odontológica especializada para crianças',
        subcategory: 'Consulta pediátrica',
        reference_price: 95.00,
        clinic_price: 130.00
      },
      {
        tuss_code: '31201060',
        cbhpm_code: '82000060',
        name: 'Aplicação de flúor em crianças',
        description: 'Aplicação tópica de flúor gel ou verniz em paciente pediátrico',
        subcategory: 'Prevenção pediátrica',
        reference_price: 40.00,
        clinic_price: 60.00
      },
      {
        tuss_code: '31301102',
        cbhpm_code: '82000108',
        name: 'Restauração em dente decíduo',
        description: 'Restauração de dente de leite com resina ou ionômero',
        subcategory: 'Restauração pediátrica',
        reference_price: 85.00,
        clinic_price: 120.00
      },
      {
        tuss_code: '31701058',
        cbhpm_code: '84000083',
        name: 'Exodontia de dente decíduo',
        description: 'Extração de dente de leite',
        subcategory: 'Exodontia pediátrica',
        reference_price: 65.00,
        clinic_price: 90.00
      },
      {
        tuss_code: '31201068',
        cbhpm_code: '82000068',
        name: 'Educação em saúde bucal infantil',
        description: 'Orientação educativa sobre higiene bucal para crianças',
        subcategory: 'Educação pediátrica',
        reference_price: 45.00,
        clinic_price: 65.00
      },
      {
        tuss_code: '31301144',
        cbhpm_code: '82000179',
        name: 'Coroa de aço em dente decíduo',
        description: 'Coroa pré-fabricada de aço inoxidável para dente de leite',
        subcategory: 'Restauração pediátrica',
        reference_price: 185.00,
        clinic_price: 250.00
      }
    ]
  },

  'dtm_dor': {
    name: 'DTM e Dor Orofacial',
    description: 'Tratamentos para disfunções temporomandibulares e dor orofacial',
    procedures: [
      {
        tuss_code: '31101071',
        cbhpm_code: '81000088',
        name: 'Consulta para DTM',
        description: 'Consulta especializada para avaliação de disfunção temporomandibular',
        subcategory: 'Consulta especializada',
        reference_price: 120.00,
        clinic_price: 160.00
      },
      {
        tuss_code: '31801054',
        cbhpm_code: '87000054',
        name: 'Placa oclusal',
        description: 'Confecção de placa miorrelaxante para DTM',
        subcategory: 'Dispositivos oclusais',
        reference_price: 485.00,
        clinic_price: 650.00
      },
      {
        tuss_code: '31801062',
        cbhpm_code: '87000062',
        name: 'Ajuste oclusal',
        description: 'Desgaste seletivo para correção de contatos prematuros',
        subcategory: 'Ajuste oclusal',
        reference_price: 285.00,
        clinic_price: 380.00
      },
      {
        tuss_code: '31801070',
        cbhpm_code: '87000070',
        name: 'Infiltração em ATM',
        description: 'Aplicação de medicamento na articulação temporomandibular',
        subcategory: 'Terapia medicamentosa',
        reference_price: 385.00,
        clinic_price: 520.00
      }
    ]
  },

  'radiologia': {
    name: 'Radiologia Oral',
    description: 'Exames radiológicos especializados',
    procedures: [
      {
        tuss_code: '31401060',
        cbhpm_code: '84000091',
        name: 'Radiografia cefalométrica',
        description: 'Radiografia lateral da cabeça para análise ortodôntica',
        subcategory: 'Radiografia especializada',
        reference_price: 95.00,
        clinic_price: 130.00
      },
      {
        tuss_code: '31401078',
        cbhpm_code: '84000099',
        name: 'Radiografia de ATM',
        description: 'Radiografia da articulação temporomandibular',
        subcategory: 'Radiografia especializada',
        reference_price: 85.00,
        clinic_price: 120.00
      },
      {
        tuss_code: '31401086',
        cbhpm_code: '84000107',
        name: 'Radiografia de seios maxilares',
        description: 'Radiografia para avaliação dos seios paranasais',
        subcategory: 'Radiografia especializada',
        reference_price: 75.00,
        clinic_price: 105.00
      },
      {
        tuss_code: '31401094',
        cbhpm_code: '84000115',
        name: 'Sialografia',
        description: 'Radiografia das glândulas salivares com contraste',
        subcategory: 'Exame com contraste',
        reference_price: 285.00,
        clinic_price: 380.00
      }
    ]
  },

  'patologia': {
    name: 'Patologia Oral',
    description: 'Diagnóstico de lesões orais e maxilofaciais',
    procedures: [
      {
        tuss_code: '31101089',
        cbhpm_code: '81000096',
        name: 'Consulta em patologia oral',
        description: 'Consulta especializada para diagnóstico de lesões orais',
        subcategory: 'Consulta especializada',
        reference_price: 145.00,
        clinic_price: 195.00
      },
      {
        tuss_code: '31401102',
        cbhpm_code: '84000123',
        name: 'Biópsia incisional',
        description: 'Remoção de fragmento de lesão para análise',
        subcategory: 'Biópsia',
        reference_price: 285.00,
        clinic_price: 380.00
      },
      {
        tuss_code: '31401110',
        cbhpm_code: '84000131',
        name: 'Biópsia excisional',
        description: 'Remoção completa de lesão para análise',
        subcategory: 'Biópsia',
        reference_price: 385.00,
        clinic_price: 520.00
      },
      {
        tuss_code: '31401128',
        cbhpm_code: '84000139',
        name: 'Citologia esfoliativa',
        description: 'Coleta de células para análise citológica',
        subcategory: 'Citologia',
        reference_price: 125.00,
        clinic_price: 170.00
      }
    ]
  },

  'estetica_avancada': {
    name: 'Estética Avançada',
    description: 'Procedimentos estéticos especializados',
    procedures: [
      {
        tuss_code: '31303044',
        cbhpm_code: '82000187',
        name: 'Harmonização facial com ácido hialurônico',
        description: 'Preenchimento facial com ácido hialurônico',
        subcategory: 'Harmonização facial',
        reference_price: 885.00,
        clinic_price: 1200.00
      },
      {
        tuss_code: '31303052',
        cbhpm_code: '82000195',
        name: 'Aplicação de toxina botulínica',
        description: 'Aplicação de botox para fins estéticos e terapêuticos',
        subcategory: 'Harmonização facial',
        reference_price: 685.00,
        clinic_price: 900.00
      },
      {
        tuss_code: '31303060',
        cbhpm_code: '82000203',
        name: 'Bichectomia',
        description: 'Remoção cirúrgica da bola de Bichat',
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
      }
    ]
  },

  'emergencia': {
    name: 'Emergências Odontológicas',
    description: 'Atendimentos de emergência e urgência',
    procedures: [
      {
        tuss_code: '31101097',
        cbhpm_code: '81000104',
        name: 'Atendimento de emergência traumática',
        description: 'Atendimento imediato para trauma dental',
        subcategory: 'Emergência traumática',
        reference_price: 185.00,
        clinic_price: 250.00
      },
      {
        tuss_code: '31101105',
        cbhpm_code: '81000112',
        name: 'Controle de hemorragia oral',
        description: 'Procedimento para controle de sangramento oral',
        subcategory: 'Emergência médica',
        reference_price: 145.00,
        clinic_price: 195.00
      },
      {
        tuss_code: '31701066',
        cbhpm_code: '84000091',
        name: 'Drenagem de abscesso',
        description: 'Drenagem cirúrgica de coleção purulenta',
        subcategory: 'Emergência infecciosa',
        reference_price: 285.00,
        clinic_price: 380.00
      },
      {
        tuss_code: '31701074',
        cbhpm_code: '84000099',
        name: 'Reimplante dentário',
        description: 'Reimplante de dente avulsionado por trauma',
        subcategory: 'Emergência traumática',
        reference_price: 485.00,
        clinic_price: 650.00
      }
    ]
  }
};

// Função para gerar todos os serviços das especialidades
export const generateAllServices = () => {
  const allServices = [];
  
  Object.entries(SPECIALTY_GROUPS).forEach(([key, group]) => {
    group.procedures.forEach(procedure => {
      allServices.push({
        ...procedure,
        category: group.name,
        specialty_group: key
      });
    });
  });
  
  return allServices;
};
