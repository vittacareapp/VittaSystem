import { cpf, cnpj } from 'cpf-cnpj-validator';

export const validateCPF = (cpfNumber: string): boolean => {
  return cpf.isValid(cpfNumber);
};

export const validateCNPJ = (cnpjNumber: string): boolean => {
  return cnpj.isValid(cnpjNumber);
};

export const formatCPF = (cpfNumber: string): string => {
  return cpf.format(cpfNumber);
};

export const formatCNPJ = (cnpjNumber: string): string => {
  return cnpj.format(cnpjNumber);
};

export const formatDocument = (document: string, type: 'CPF' | 'CNPJ'): string => {
  if (type === 'CPF') {
    return formatCPF(document);
  }
  return formatCNPJ(document);
};

export const validateDocument = (document: string, type: 'CPF' | 'CNPJ'): boolean => {
  if (type === 'CPF') {
    return validateCPF(document);
  }
  return validateCNPJ(document);
};

export const getDocumentType = (document: string): 'CPF' | 'CNPJ' | null => {
  const cleanDoc = document.replace(/\D/g, '');
  
  if (cleanDoc.length === 11) {
    return validateCPF(cleanDoc) ? 'CPF' : null;
  }
  
  if (cleanDoc.length === 14) {
    return validateCNPJ(cleanDoc) ? 'CNPJ' : null;
  }
  
  return null;
};