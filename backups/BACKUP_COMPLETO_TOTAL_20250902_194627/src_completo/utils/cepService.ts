// Serviço para busca de CEP via ViaCEP
export interface CEPData {
  cep: string;
  logradouro: string;
  complemento: string;
  bairro: string;
  localidade: string;
  uf: string;
  ibge: string;
  gia: string;
  ddd: string;
  siafi: string;
}

export interface AddressData {
  street: string;
  neighborhood: string;
  city: string;
  state: string;
  zip_code: string;
}

export class CEPService {
  private static readonly VIACEP_URL = 'https://viacep.com.br/ws';

  static async searchCEP(cep: string): Promise<AddressData | null> {
    try {
      // Limpar CEP (remover caracteres não numéricos)
      const cleanCEP = cep.replace(/\D/g, '');
      
      // Validar formato do CEP
      if (cleanCEP.length !== 8) {
        throw new Error('CEP deve ter 8 dígitos');
      }

      // Fazer requisição para ViaCEP
      const response = await fetch(`${this.VIACEP_URL}/${cleanCEP}/json/`);
      
      if (!response.ok) {
        throw new Error('Erro na consulta do CEP');
      }

      const data: CEPData = await response.json();
      
      // Verificar se o CEP foi encontrado
      if (data.erro) {
        throw new Error('CEP não encontrado');
      }

      // Retornar dados formatados
      return {
        street: data.logradouro,
        neighborhood: data.bairro,
        city: data.localidade,
        state: data.uf,
        zip_code: this.formatCEP(cleanCEP)
      };
    } catch (error) {
      console.error('Erro ao buscar CEP:', error);
      return null;
    }
  }

  static formatCEP(cep: string): string {
    const cleanCEP = cep.replace(/\D/g, '');
    
    if (cleanCEP.length !== 8) {
      return cep;
    }

    return `${cleanCEP.slice(0, 5)}-${cleanCEP.slice(5)}`;
  }

  static validateCEP(cep: string): boolean {
    const cleanCEP = cep.replace(/\D/g, '');
    return cleanCEP.length === 8 && /^\d{8}$/.test(cleanCEP);
  }

  // Função para buscar múltiplos CEPs (útil para validação em lote)
  static async searchMultipleCEPs(ceps: string[]): Promise<(AddressData | null)[]> {
    const promises = ceps.map(cep => this.searchCEP(cep));
    return Promise.all(promises);
  }

  // Função para sugerir CEPs próximos (em caso de erro de digitação)
  static async suggestSimilarCEPs(cep: string): Promise<string[]> {
    try {
      const cleanCEP = cep.replace(/\D/g, '');
      
      if (cleanCEP.length < 5) {
        return [];
      }

      // Gerar variações do CEP para sugestões
      const suggestions: string[] = [];
      const base = cleanCEP.slice(0, 5);
      
      // Sugerir CEPs próximos (últimos 3 dígitos variando)
      for (let i = 0; i < 10; i++) {
        const suffix = String(i).padStart(3, '0');
        suggestions.push(`${base}${suffix}`);
      }

      return suggestions;
    } catch (error) {
      console.error('Erro ao gerar sugestões de CEP:', error);
      return [];
    }
  }
}