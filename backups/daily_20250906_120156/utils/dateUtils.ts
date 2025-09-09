/**
 * Sprint 8: Utilitários de Data - Melhores Práticas 2025
 * Baseado em pesquisa da comunidade para inputs HTML datetime-local
 */

/**
 * Converte ISO string para formato datetime-local input
 * Solução baseada em melhores práticas da comunidade
 */
export const formatForDateTimeLocal = (isoString: string): string => {
  try {
    if (!isoString) return '';
    
    // Remove timezone e segundos para formato HTML datetime-local
    const date = new Date(isoString);
    return date.toISOString().slice(0, 16);
  } catch (error) {
    console.error('Erro ao formatar data:', error);
    return '';
  }
};

/**
 * Converte datetime-local input para ISO string
 */
export const formatFromDateTimeLocal = (dateTimeLocal: string): string => {
  try {
    if (!dateTimeLocal) return '';
    
    // Adiciona segundos se necessário e converte para ISO
    const date = new Date(dateTimeLocal);
    return date.toISOString();
  } catch (error) {
    console.error('Erro ao converter data:', error);
    return new Date().toISOString();
  }
};

/**
 * Valida se data está no formato correto
 */
export const isValidDateTime = (dateString: string): boolean => {
  try {
    const date = new Date(dateString);
    return !isNaN(date.getTime());
  } catch {
    return false;
  }
};

/**
 * Formata data para exibição brasileira
 */
export const formatDateBR = (isoString: string): string => {
  try {
    if (!isoString) return '';
    
    const date = new Date(isoString);
    return date.toLocaleDateString('pt-BR');
  } catch (error) {
    console.error('Erro ao formatar data BR:', error);
    return '';
  }
};

/**
 * Formata datetime para exibição brasileira
 */
export const formatDateTimeBR = (isoString: string): string => {
  try {
    if (!isoString) return '';
    
    const date = new Date(isoString);
    return date.toLocaleDateString('pt-BR') + ' ' + 
           date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  } catch (error) {
    console.error('Erro ao formatar datetime BR:', error);
    return '';
  }
};
