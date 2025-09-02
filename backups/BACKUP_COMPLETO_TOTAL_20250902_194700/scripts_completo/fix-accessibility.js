#!/usr/bin/env node

import fs from 'fs';
import path from 'path';

// Arquivos para corrigir
const filesToFix = [
  'src/components/Clinical/ProfessionalManagement.tsx',
  'src/components/Clinical/Prostheses.tsx', 
  'src/components/Clinical/OrthodonticTreatments.tsx'
];

// Padrões de correção para acessibilidade
const accessibilityFixes = [
  // Selects sem aria-label
  {
    pattern: /(<select[^>]*?)(\s*>)/g,
    replacement: (match, p1, p2) => {
      if (!p1.includes('aria-label') && !p1.includes('title')) {
        return `${p1} aria-label="Selecionar opção" title="Selecionar opção"${p2}`;
      }
      return match;
    }
  },
  // Inputs sem placeholder ou title
  {
    pattern: /(<input[^>]*type="text"[^>]*?)(\s*\/?>)/g,
    replacement: (match, p1, p2) => {
      if (!p1.includes('placeholder') && !p1.includes('title')) {
        return `${p1} placeholder="Digite aqui" title="Campo de entrada"${p2}`;
      }
      return match;
    }
  },
  // Inputs de email sem atributos
  {
    pattern: /(<input[^>]*type="email"[^>]*?)(\s*\/?>)/g,
    replacement: (match, p1, p2) => {
      if (!p1.includes('placeholder') && !p1.includes('title')) {
        return `${p1} placeholder="Digite o email" title="Campo de email"${p2}`;
      }
      return match;
    }
  },
  // Inputs de telefone sem atributos
  {
    pattern: /(<input[^>]*type="tel"[^>]*?)(\s*\/?>)/g,
    replacement: (match, p1, p2) => {
      if (!p1.includes('placeholder') && !p1.includes('title')) {
        return `${p1} placeholder="Digite o telefone" title="Campo de telefone"${p2}`;
      }
      return match;
    }
  },
  // Inputs de data sem atributos
  {
    pattern: /(<input[^>]*type="date"[^>]*?)(\s*\/?>)/g,
    replacement: (match, p1, p2) => {
      if (!p1.includes('title')) {
        return `${p1} title="Selecione a data"${p2}`;
      }
      return match;
    }
  },
  // Inputs de número sem atributos
  {
    pattern: /(<input[^>]*type="number"[^>]*?)(\s*\/?>)/g,
    replacement: (match, p1, p2) => {
      if (!p1.includes('placeholder') && !p1.includes('title')) {
        return `${p1} placeholder="Digite o número" title="Campo numérico"${p2}`;
      }
      return match;
    }
  },
  // Textareas sem atributos
  {
    pattern: /(<textarea[^>]*?)(\s*>)/g,
    replacement: (match, p1, p2) => {
      if (!p1.includes('placeholder') && !p1.includes('title')) {
        return `${p1} placeholder="Digite aqui" title="Campo de texto"${p2}`;
      }
      return match;
    }
  }
];

function fixAccessibility() {
  console.log('🔧 Iniciando correções de acessibilidade...\n');
  
  let totalFixes = 0;
  
  filesToFix.forEach(filePath => {
    if (!fs.existsSync(filePath)) {
      console.log(`⚠️  Arquivo não encontrado: ${filePath}`);
      return;
    }
    
    console.log(`📝 Corrigindo: ${filePath}`);
    let content = fs.readFileSync(filePath, 'utf8');
    let fileFixCount = 0;
    
    accessibilityFixes.forEach(fix => {
      const beforeCount = (content.match(fix.pattern) || []).length;
      content = content.replace(fix.pattern, fix.replacement);
      const afterCount = (content.match(fix.pattern) || []).length;
      const fixesApplied = beforeCount - afterCount;
      fileFixCount += fixesApplied;
    });
    
    if (fileFixCount > 0) {
      fs.writeFileSync(filePath, content, 'utf8');
      console.log(`   ✅ ${fileFixCount} correções aplicadas`);
      totalFixes += fileFixCount;
    } else {
      console.log(`   ℹ️  Nenhuma correção necessária`);
    }
  });
  
  console.log(`\n🎉 Correções de acessibilidade concluídas!`);
  console.log(`📊 Total de correções aplicadas: ${totalFixes}`);
}

// Executar correções
fixAccessibility();
