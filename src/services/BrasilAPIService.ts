import axios from 'axios';

/**
 * Serviço para integração com APIs brasileiras gratuitas
 * Foco em automação de cadastros para clínicas
 */
export class BrasilAPIService {
  
  private static readonly BASE_URL = 'https://brasilapi.com.br/api';
  private static readonly IBGE_URL = 'https://servicodados.ibge.gov.br/api/v1';
  private static readonly CACHE_TTL = 24 * 60 * 60 * 1000; // 24 horas
  
  /**
   * Consultar CNPJ na Receita Federal (gratuito)
   */
  static async consultaCNPJ(cnpj: string) {
    try {
      const cnpjLimpo = cnpj.replace(/\D/g, '');
      
      if (cnpjLimpo.length !== 14) {
        throw new Error('CNPJ deve ter 14 dígitos');
      }
      
      const response = await axios.get(`${this.BASE_URL}/cnpj/v1/${cnpjLimpo}`, {
        timeout: 10000
      });
      
      const dados = response.data;
      
      return {
        razao_social: dados.legal_nature || dados.company_name,
        nome_fantasia: dados.trade_name || '',
        cnae_principal: dados.main_activity?.code || '',
        cnae_descricao: dados.main_activity?.text || '',
        endereco: {
          logradouro: dados.street || '',
          numero: dados.number || '',
          complemento: dados.additional_address_details || '',
          bairro: dados.neighborhood || '',
          cidade: dados.city || '',
          uf: dados.state || '',
          cep: dados.zip_code || ''
        },
        situacao: dados.registration_status,
        telefone: dados.phone || '',
        email: dados.email || '',
        porte_empresa: dados.company_size || '',
        natureza_juridica: dados.legal_nature || ''
      };
      
    } catch (error) {
      console.error('Erro ao consultar CNPJ:', error);
      throw new Error('Erro ao consultar CNPJ. Verifique o número e tente novamente.');
    }
  }
  
  /**
   * Consultar CEP (gratuito)
   */
  static async consultaCEP(cep: string) {
    try {
      const cepLimpo = cep.replace(/\D/g, '');
      
      if (cepLimpo.length !== 8) {
        throw new Error('CEP deve ter 8 dígitos');
      }
      
      const response = await axios.get(`${this.BASE_URL}/cep/v1/${cepLimpo}`, {
        timeout: 5000
      });
      
      const dados = response.data;
      
      return {
        logradouro: dados.street || '',
        bairro: dados.neighborhood || '',
        cidade: dados.city || '',
        uf: dados.state || '',
        cep: dados.cep || cepLimpo,
        ibge_codigo: dados.city_ibge_code || ''
      };
      
    } catch (error) {
      console.error('Erro ao consultar CEP:', error);
      throw new Error('CEP não encontrado. Verifique o número e tente novamente.');
    }
  }
  
  /**
   * Listar municípios brasileiros (IBGE - gratuito)
   */
  static async getMunicipiosBrasil() {
    try {
      const cacheKey = 'municipios_brasil';
      const cached = localStorage.getItem(cacheKey);
      
      if (cached) {
        const { data, timestamp } = JSON.parse(cached);
        if (Date.now() - timestamp < this.CACHE_TTL) {
          return data;
        }
      }
      
      const response = await axios.get(`${this.IBGE_URL}/localidades/municipios`, {
        timeout: 15000
      });
      
      const municipios = response.data.map((municipio: any) => ({
        id: municipio.id,
        nome: municipio.nome,
        uf: municipio.microrregiao?.mesorregiao?.UF?.sigla || '',
        codigo_ibge: municipio.id,
        regiao: municipio.microrregiao?.mesorregiao?.UF?.regiao?.nome || ''
      }));
      
      // Cache por 24 horas
      localStorage.setItem(cacheKey, JSON.stringify({
        data: municipios,
        timestamp: Date.now()
      }));
      
      return municipios;
      
    } catch (error) {
      console.error('Erro ao carregar municípios:', error);
      return [];
    }
  }
  
  /**
   * Consultar ISS por município (base local)
   */
  static getISSMunicipal(codigoIBGE: string): number {
    // Base local com principais municípios brasileiros
    const issMunicipal: Record<string, number> = {
      // Capitais principais
      '3550308': 5.0,  // São Paulo - 5%
      '3304557': 3.0,  // Rio de Janeiro - 3%
      '4314902': 2.0,  // Porto Alegre - 2%
      '2927408': 5.0,  // Salvador - 5%
      '2611606': 5.0,  // Recife - 5%
      '2304400': 5.0,  // Fortaleza - 5%
      '3106200': 5.0,  // Belo Horizonte - 5%
      '5300108': 5.0,  // Brasília - 5%
      '4106902': 3.0,  // Curitiba - 3%
      '2704302': 5.0,  // Maceió - 5%
      
      // Cidades médias (padrão 3-4%)
      'default': 3.5
    };
    
    return issMunicipal[codigoIBGE] || issMunicipal['default'];
  }
  
  /**
   * Consultar CNAE para clínicas (base local)
   */
  static getCNAEClinicas() {
    return [
      {
        codigo: '8630-5/01',
        descricao: 'Atividade médica ambulatorial com recursos para realização de procedimentos cirúrgicos',
        tipo: 'MEDICINA'
      },
      {
        codigo: '8630-5/02', 
        descricao: 'Atividade médica ambulatorial com recursos para realização de exames complementares',
        tipo: 'MEDICINA'
      },
      {
        codigo: '8630-5/03',
        descricao: 'Atividade médica ambulatorial restrita a consultas',
        tipo: 'MEDICINA'
      },
      {
        codigo: '8640-2/01',
        descricao: 'Atividade odontológica com recursos para realização de procedimentos cirúrgicos',
        tipo: 'ODONTOLOGIA'
      },
      {
        codigo: '8640-2/02',
        descricao: 'Atividade odontológica sem recursos para realização de procedimentos cirúrgicos',
        tipo: 'ODONTOLOGIA'
      },
      {
        codigo: '8650-0/01',
        descricao: 'Atividades de psicologia e psicanálise',
        tipo: 'PSICOLOGIA'
      },
      {
        codigo: '8650-0/02',
        descricao: 'Atividades de fisioterapia',
        tipo: 'FISIOTERAPIA'
      },
      {
        codigo: '8650-0/03',
        descricao: 'Atividades de terapia ocupacional',
        tipo: 'TERAPIA'
      },
      {
        codigo: '8650-0/04',
        descricao: 'Atividades de fonoaudiologia',
        tipo: 'FONOAUDIOLOGIA'
      },
      {
        codigo: '8650-0/05',
        descricao: 'Atividades de nutrição',
        tipo: 'NUTRICAO'
      }
    ];
  }
  
  /**
   * Determinar regime tributário recomendado por faturamento
   */
  static getRegimeRecomendado(faturamentoAnual: number): {
    regime: string;
    anexo?: string;
    aliquota_estimada: number;
    observacoes: string;
  } {
    if (faturamentoAnual <= 81000) {
      return {
        regime: 'MEI',
        aliquota_estimada: 0.05, // 5% fixo
        observacoes: 'MEI - Microempreendedor Individual (até R$ 81.000/ano)'
      };
    }
    
    if (faturamentoAnual <= 4800000) {
      return {
        regime: 'SIMPLES_NACIONAL',
        anexo: 'III', // Serviços em geral
        aliquota_estimada: 0.06, // 6% inicial Anexo III
        observacoes: 'Simples Nacional Anexo III - Serviços (até R$ 4.8M/ano)'
      };
    }
    
    if (faturamentoAnual <= 78000000) {
      return {
        regime: 'LUCRO_PRESUMIDO',
        aliquota_estimada: 0.1165, // 11,65% (IRPJ + CSLL + PIS + COFINS)
        observacoes: 'Lucro Presumido - Tributação sobre presunção (até R$ 78M/ano)'
      };
    }
    
    return {
      regime: 'LUCRO_REAL',
      aliquota_estimada: 0.34, // 34% (IRPJ + CSLL + PIS + COFINS)
      observacoes: 'Lucro Real - Tributação sobre lucro apurado (acima R$ 78M/ano)'
    };
  }
  
  /**
   * Validar CPF (algoritmo oficial)
   */
  static validarCPF(cpf: string): boolean {
    const cpfLimpo = cpf.replace(/\D/g, '');
    
    if (cpfLimpo.length !== 11 || /^(\d)\1{10}$/.test(cpfLimpo)) {
      return false;
    }
    
    let soma = 0;
    let resto;
    
    // Validar primeiro dígito
    for (let i = 1; i <= 9; i++) {
      soma += parseInt(cpfLimpo.substring(i - 1, i)) * (11 - i);
    }
    resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11) resto = 0;
    if (resto !== parseInt(cpfLimpo.substring(9, 10))) return false;
    
    // Validar segundo dígito
    soma = 0;
    for (let i = 1; i <= 10; i++) {
      soma += parseInt(cpfLimpo.substring(i - 1, i)) * (12 - i);
    }
    resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11) resto = 0;
    if (resto !== parseInt(cpfLimpo.substring(10, 11))) return false;
    
    return true;
  }
  
  /**
   * Validar CNPJ (algoritmo oficial)
   */
  static validarCNPJ(cnpj: string): boolean {
    const cnpjLimpo = cnpj.replace(/\D/g, '');
    
    if (cnpjLimpo.length !== 14) return false;
    
    // Validar primeiro dígito
    let tamanho = cnpjLimpo.length - 2;
    let numeros = cnpjLimpo.substring(0, tamanho);
    let digitos = cnpjLimpo.substring(tamanho);
    let soma = 0;
    let pos = tamanho - 7;
    
    for (let i = tamanho; i >= 1; i--) {
      soma += parseInt(numeros.charAt(tamanho - i)) * pos--;
      if (pos < 2) pos = 9;
    }
    
    let resultado = soma % 11 < 2 ? 0 : 11 - soma % 11;
    if (resultado !== parseInt(digitos.charAt(0))) return false;
    
    // Validar segundo dígito
    tamanho = tamanho + 1;
    numeros = cnpjLimpo.substring(0, tamanho);
    soma = 0;
    pos = tamanho - 7;
    
    for (let i = tamanho; i >= 1; i--) {
      soma += parseInt(numeros.charAt(tamanho - i)) * pos--;
      if (pos < 2) pos = 9;
    }
    
    resultado = soma % 11 < 2 ? 0 : 11 - soma % 11;
    if (resultado !== parseInt(digitos.charAt(1))) return false;
    
    return true;
  }
  
  /**
   * Formatar CPF
   */
  static formatarCPF(cpf: string): string {
    const cpfLimpo = cpf.replace(/\D/g, '');
    return cpfLimpo.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  }
  
  /**
   * Formatar CNPJ
   */
  static formatarCNPJ(cnpj: string): string {
    const cnpjLimpo = cnpj.replace(/\D/g, '');
    return cnpjLimpo.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
  }
  
  /**
   * Consultar bancos brasileiros (BACEN)
   */
  static async getBancosBrasil() {
    try {
      const response = await axios.get(`${this.BASE_URL}/banks/v1`, {
        timeout: 10000
      });
      
      return response.data.map((banco: any) => ({
        codigo: banco.code,
        nome: banco.name,
        nome_completo: banco.fullName || banco.name,
        ispb: banco.ispb
      }));
      
    } catch (error) {
      console.error('Erro ao carregar bancos:', error);
      // Fallback com bancos principais
      return this.getBancosPrincipais();
    }
  }
  
  /**
   * Bancos principais (fallback)
   */
  private static getBancosPrincipais() {
    return [
      { codigo: '001', nome: 'Banco do Brasil', nome_completo: 'Banco do Brasil S.A.' },
      { codigo: '033', nome: 'Santander', nome_completo: 'Banco Santander Brasil S.A.' },
      { codigo: '104', nome: 'Caixa', nome_completo: 'Caixa Econômica Federal' },
      { codigo: '237', nome: 'Bradesco', nome_completo: 'Banco Bradesco S.A.' },
      { codigo: '341', nome: 'Itaú', nome_completo: 'Itaú Unibanco S.A.' },
      { codigo: '260', nome: 'Nu Pagamentos', nome_completo: 'Nu Pagamentos S.A.' },
      { codigo: '290', nome: 'PagBank', nome_completo: 'PagSeguro Internet S.A.' },
      { codigo: '323', nome: 'Mercado Pago', nome_completo: 'Mercado Pago S.A.' }
    ];
  }
  
  /**
   * Consultar feriados nacionais (para calendário fiscal)
   */
  static async getFeriadosNacionais(ano: number = new Date().getFullYear()) {
    try {
      const response = await axios.get(`${this.BASE_URL}/feriados/v1/${ano}`, {
        timeout: 5000
      });
      
      return response.data.map((feriado: any) => ({
        data: feriado.date,
        nome: feriado.name,
        tipo: feriado.type
      }));
      
    } catch (error) {
      console.error('Erro ao carregar feriados:', error);
      return [];
    }
  }
  
  /**
   * Calcular alíquota Simples Nacional por faturamento
   */
  static calcularSimples(faturamento12Meses: number, anexo: 'III' | 'V' = 'III'): {
    aliquota: number;
    faixa: number;
    deducao: number;
    valor_das: number;
  } {
    // Anexo III - Serviços em geral (clínicas)
    const tabelaAnexoIII = [
      { ate: 180000, aliquota: 0.06, deducao: 0 },
      { ate: 360000, aliquota: 0.112, deducao: 9360 },
      { ate: 720000, aliquota: 0.135, deducao: 17640 },
      { ate: 1800000, aliquota: 0.16, deducao: 35640 },
      { ate: 3600000, aliquota: 0.21, deducao: 125640 },
      { ate: 4800000, aliquota: 0.33, deducao: 648000 }
    ];
    
    const faixa = tabelaAnexoIII.find(f => faturamento12Meses <= f.ate);
    
    if (!faixa) {
      throw new Error('Faturamento acima do limite Simples Nacional (R$ 4.8M)');
    }
    
    const aliquotaEfetiva = faixa.aliquota;
    const deducao = faixa.deducao;
    const valorDAS = (faturamento12Meses * aliquotaEfetiva) - deducao;
    
    return {
      aliquota: aliquotaEfetiva,
      faixa: tabelaAnexoIII.indexOf(faixa) + 1,
      deducao: deducao,
      valor_das: Math.max(valorDAS, 0)
    };
  }
}
