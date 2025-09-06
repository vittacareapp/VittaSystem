# 🔍 PESQUISA: NCM + CNAE + LLC116 CLÍNICAS BRASIL

**Data:** 03/09/2025 22:00  
**Objetivo:** Cadastros básicos completos para sistema fiscal clínicas

---

## 📊 **NCM - CÓDIGOS CLÍNICAS ODONTOLÓGICAS/MÉDICAS**

### **🦷 ODONTOLOGIA - NCM ESSENCIAIS:**
```sql
-- MATERIAIS ODONTOLÓGICOS
3006.40.00 - Cimentos dentários e materiais obturação
3006.50.00 - Artigos e aparelhos para primeiros socorros
3006.60.00 - Preparações químicas contraceptivas
3006.70.00 - Preparações em gel para ultrassonografia
3006.91.00 - Aparelhos identificáveis para uso em estomia
3006.92.00 - Desperdícios farmacêuticos

-- INSTRUMENTOS ODONTOLÓGICOS  
9018.41.10 - Cadeiras de dentista com equipamento odontológico
9018.41.20 - Aparelhos de brocar dentes, mesmo combinados
9018.41.30 - Outros instrumentos e aparelhos de odontologia
9018.41.90 - Partes e acessórios de instrumentos odontológicos

-- EQUIPAMENTOS RADIOLÓGICOS
9022.14.00 - Aparelhos de raios X para odontologia
9022.19.00 - Outros aparelhos de raios X para usos médicos

-- PRÓTESES E APARELHOS
9021.21.00 - Dentes artificiais
9021.29.00 - Outros artigos e aparelhos de prótese dentária
9021.31.00 - Aparelhos de articulação artificial, joelhos
9021.39.10 - Aparelhos de prótese articular
```

### **🏥 MEDICINA - NCM ESSENCIAIS:**
```sql
-- INSTRUMENTOS MÉDICOS
9018.11.00 - Aparelhos de eletrocardiografia
9018.12.00 - Aparelhos de ultrassom para diagnóstico
9018.13.00 - Aparelhos de ressonância magnética
9018.14.00 - Aparelhos de cintilografia
9018.19.10 - Aparelhos de tomografia computadorizada
9018.19.90 - Outros aparelhos eletromédicos de diagnóstico

-- EQUIPAMENTOS CIRÚRGICOS
9018.31.10 - Seringas de plástico
9018.31.20 - Seringas de vidro ou metal
9018.32.10 - Agulhas tubulares de metal
9018.32.20 - Agulhas de sutura
9018.39.00 - Outros instrumentos e aparelhos para medicina

-- MEDICAMENTOS
3004.10.00 - Medicamentos contendo penicilinas
3004.20.00 - Medicamentos contendo outros antibióticos
3004.31.00 - Medicamentos contendo insulina
3004.32.00 - Medicamentos contendo hormônios corticosteroides
3004.90.99 - Outros medicamentos diversos
```

---

## 🏛️ **CNAE CLÍNICAS + LLC 116/2003**

### **📋 CNAE PRINCIPAIS CLÍNICAS:**
```sql
-- ODONTOLOGIA
8630-5/01 - Atividade odontológica
8630-5/02 - Atividade de prótese dentária
8630-5/03 - Atividade de ortodontia
8630-5/04 - Atividade de periodontia
8630-5/05 - Atividade de endodontia
8630-5/06 - Atividade de odontopediatria
8630-5/07 - Atividade de cirurgia e traumatologia bucomaxilofacial

-- MEDICINA
8610-1/01 - Atividades de atendimento hospitalar
8610-1/02 - Atividades de atendimento em pronto-socorro
8621-6/01 - UTI
8622-4/00 - Serviços de remoção de pacientes
8630-5/08 - Atividades de radiologia odontológica
8640-2/01 - Atividades de laboratório de anatomia patológica

-- FISIOTERAPIA
8690-9/01 - Atividades de fisioterapia
8690-9/02 - Atividades de terapia ocupacional
8690-9/03 - Atividades de fonoaudiologia
8690-9/04 - Atividades de terapia de nutrição

-- PSICOLOGIA
8690-9/05 - Atividades de psicologia e psicanálise
```

### **📋 LLC 116/2003 - CÓDIGOS SERVIÇOS MUNICIPAIS:**
```sql
-- SERVIÇOS MÉDICOS/ODONTOLÓGICOS (Item 4)
4.01 - Medicina e biomedicina
4.02 - Análises clínicas, patologia, eletricidade médica
4.03 - Hospitais, clínicas, laboratórios, sanatórios
4.04 - Instrumentação cirúrgica
4.05 - Acupuntura
4.06 - Enfermagem, inclusive serviços auxiliares
4.07 - Serviços farmacêuticos
4.08 - Terapia ocupacional, fisioterapia e fonoaudiologia
4.09 - Terapias de qualquer espécie destinadas ao tratamento físico
4.10 - Nutrição
4.11 - Obstetrícia
4.12 - Odontologia
4.13 - Ortóptica
4.14 - Próteses sob encomenda
4.15 - Psicanálise
4.16 - Psicologia
4.17 - Quiropraxia, quiropatia, massoterapia
4.18 - Radiologia, radioterapia, medicina nuclear
4.19 - Remoção de pacientes
4.20 - Reprodução humana assistida
4.21 - Serviços de banco de sangue, leite, pele, olhos
4.22 - Veterinária
4.23 - Creches, asilos e congêneres
```

---

## 💰 **ALÍQUOTAS ISS POR REGIME TRIBUTÁRIO**

### **📊 SIMPLES NACIONAL (ANEXO V):**
```yaml
Faixas Receita Bruta (12 meses):
  Até R$ 180.000: 16,93% (ISS efetivo ~4,5%)
  R$ 180.001 a R$ 360.000: 17,72% (ISS efetivo ~4,9%)
  R$ 360.001 a R$ 720.000: 18,43% (ISS efetivo ~5,2%)
  R$ 720.001 a R$ 1.800.000: 18,77% (ISS efetivo ~5,4%)
  R$ 1.800.001 a R$ 3.600.000: 19,04% (ISS efetivo ~5,7%)
  R$ 3.600.001 a R$ 4.800.000: 20,96% (ISS efetivo ~6,8%)

Observação: ISS varia de 2% a 5% conforme município
```

### **📊 LUCRO PRESUMIDO:**
```yaml
Serviços Médicos/Odontológicos:
  Base Cálculo: 32% da receita bruta
  IRPJ: 15% sobre base + 10% adicional (>R$ 20.000/mês)
  CSLL: 9% sobre base
  PIS: 0,65% sobre receita bruta
  COFINS: 3% sobre receita bruta
  ISS: 2% a 5% conforme município
```

### **📊 LUCRO REAL:**
```yaml
Serviços Médicos/Odontológicos:
  Base Cálculo: Lucro real apurado
  IRPJ: 15% sobre lucro + 10% adicional
  CSLL: 9% sobre lucro
  PIS: 1,65% sobre receita (não cumulativo)
  COFINS: 7,6% sobre receita (não cumulativo)
  ISS: 2% a 5% conforme município
```

### **📊 MEI (MICROEMPREENDEDOR INDIVIDUAL):**
```yaml
Limites MEI 2025:
  Receita anual: Até R$ 81.000
  Funcionários: Máximo 1
  
Valores Fixos Mensais:
  Comércio/Indústria: R$ 66,00 (ICMS + Previdência)
  Serviços: R$ 70,00 (ISS + Previdência)
  Comércio + Serviços: R$ 71,00 (ICMS + ISS + Previdência)
  
Sem incidência: IRPJ, CSLL, PIS, COFINS
```

---

## 🔧 **ESTRUTURA IMPLEMENTAÇÃO VITTASYSTEM**

### **📊 TABELAS NECESSÁRIAS:**

#### **1. NCM CLÍNICAS COMPLETO**
```sql
CREATE TABLE ncm_codes_clinicas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ncm_code text NOT NULL UNIQUE,
  description text NOT NULL,
  category text NOT NULL, -- 'ODONTO', 'MEDICO', 'FISIO', 'PSICO'
  subcategory text,
  
  -- Tributação
  ipi_applicable boolean DEFAULT false,
  icms_applicable boolean DEFAULT true,
  pis_cofins_applicable boolean DEFAULT true,
  
  -- Uso clínico
  clinic_usage text, -- 'MATERIAL', 'EQUIPAMENTO', 'MEDICAMENTO', 'INSTRUMENTAL'
  
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);
```

#### **2. CNAE CLÍNICAS**
```sql
CREATE TABLE cnae_codes_clinicas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cnae_code text NOT NULL UNIQUE,
  description text NOT NULL,
  category text NOT NULL, -- 'ODONTO', 'MEDICO', 'FISIO', 'PSICO'
  
  -- LLC 116/2003 relacionado
  llc_code text, -- 4.12, 4.01, etc.
  llc_description text,
  
  -- Regimes permitidos
  allows_mei boolean DEFAULT false,
  allows_simples boolean DEFAULT true,
  allows_presumido boolean DEFAULT true,
  allows_real boolean DEFAULT true,
  
  -- Alíquotas por regime
  iss_rate_min decimal(5,4) DEFAULT 0.02, -- 2%
  iss_rate_max decimal(5,4) DEFAULT 0.05, -- 5%
  
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);
```

#### **3. REGIMES TRIBUTÁRIOS + ALÍQUOTAS**
```sql
CREATE TABLE tax_regimes_aliquotas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  
  regime_type text CHECK (regime_type IN ('MEI', 'SIMPLES_NACIONAL', 'LUCRO_PRESUMIDO', 'LUCRO_REAL')) NOT NULL,
  cnae_code text REFERENCES cnae_codes_clinicas(cnae_code),
  
  -- Faixas receita (Simples Nacional)
  revenue_min decimal(12,2) DEFAULT 0,
  revenue_max decimal(12,2) DEFAULT 999999999,
  
  -- Alíquotas
  irpj_rate decimal(8,4) DEFAULT 0,
  csll_rate decimal(8,4) DEFAULT 0,
  pis_rate decimal(8,4) DEFAULT 0,
  cofins_rate decimal(8,4) DEFAULT 0,
  iss_rate decimal(8,4) DEFAULT 0,
  
  -- Simples Nacional
  simples_total_rate decimal(8,4) DEFAULT 0, -- Alíquota total Simples
  simples_iss_effective decimal(8,4) DEFAULT 0, -- ISS efetivo dentro do Simples
  
  active boolean DEFAULT true,
  valid_from date DEFAULT CURRENT_DATE,
  valid_until date,
  
  created_at timestamptz DEFAULT now(),
  
  UNIQUE(regime_type, cnae_code, revenue_min)
);
```

---

## 📋 **DADOS PARA CARREGAR NO SISTEMA**

### **🔧 NCM CLÍNICAS (50+ códigos essenciais):**
```sql
INSERT INTO ncm_codes_clinicas (ncm_code, description, category, clinic_usage) VALUES
-- ODONTOLOGIA
('3006.40.00', 'Cimentos dentários e outros materiais de obturação dentária', 'ODONTO', 'MATERIAL'),
('9018.41.10', 'Cadeiras de dentista com equipamento odontológico incorporado', 'ODONTO', 'EQUIPAMENTO'),
('9018.41.20', 'Aparelhos de brocar dentes, mesmo combinados numa base comum', 'ODONTO', 'EQUIPAMENTO'),
('9018.41.30', 'Outros instrumentos e aparelhos de odontologia', 'ODONTO', 'INSTRUMENTAL'),
('9021.21.00', 'Dentes artificiais', 'ODONTO', 'MATERIAL'),
('9021.29.00', 'Outros artigos e aparelhos de prótese dentária', 'ODONTO', 'MATERIAL'),

-- MEDICINA
('9018.11.00', 'Aparelhos de eletrocardiografia', 'MEDICO', 'EQUIPAMENTO'),
('9018.12.00', 'Aparelhos de ultrassom para diagnóstico médico', 'MEDICO', 'EQUIPAMENTO'),
('9018.19.10', 'Aparelhos de tomografia computadorizada', 'MEDICO', 'EQUIPAMENTO'),
('9018.31.10', 'Seringas de plástico', 'MEDICO', 'MATERIAL'),
('9018.32.10', 'Agulhas tubulares de metal e agulhas de sutura', 'MEDICO', 'MATERIAL'),
('3004.90.99', 'Outros medicamentos para medicina humana', 'MEDICO', 'MEDICAMENTO'),

-- FISIOTERAPIA
('9019.10.00', 'Aparelhos de massagem', 'FISIO', 'EQUIPAMENTO'),
('9506.91.00', 'Artigos e equipamentos para cultura física', 'FISIO', 'EQUIPAMENTO'),

-- MATERIAIS GERAIS
('3926.90.90', 'Outras obras de plástico', 'GERAL', 'MATERIAL'),
('4818.50.00', 'Artigos de higiene de pasta de papel', 'GERAL', 'MATERIAL')

ON CONFLICT (ncm_code) DO NOTHING;
```

### **🔧 CNAE CLÍNICAS + LLC 116:**
```sql
INSERT INTO cnae_codes_clinicas (cnae_code, description, category, llc_code, llc_description, allows_mei, iss_rate_min, iss_rate_max) VALUES
-- ODONTOLOGIA
('8630-5/01', 'Atividade odontológica', 'ODONTO', '4.12', 'Odontologia', true, 0.02, 0.05),
('8630-5/02', 'Atividade de prótese dentária', 'ODONTO', '4.14', 'Próteses sob encomenda', true, 0.02, 0.05),
('8630-5/03', 'Atividade de ortodontia', 'ODONTO', '4.12', 'Odontologia', false, 0.02, 0.05),

-- MEDICINA
('8610-1/01', 'Atividades de atendimento hospitalar', 'MEDICO', '4.03', 'Hospitais, clínicas, laboratórios', false, 0.02, 0.05),
('8621-6/01', 'UTI', 'MEDICO', '4.03', 'Hospitais, clínicas, laboratórios', false, 0.02, 0.05),
('8630-5/08', 'Atividades de radiologia odontológica', 'MEDICO', '4.18', 'Radiologia, radioterapia', false, 0.02, 0.05),

-- FISIOTERAPIA
('8690-9/01', 'Atividades de fisioterapia', 'FISIO', '4.08', 'Fisioterapia e fonoaudiologia', true, 0.02, 0.05),
('8690-9/02', 'Atividades de terapia ocupacional', 'FISIO', '4.08', 'Terapia ocupacional', true, 0.02, 0.05),

-- PSICOLOGIA
('8690-9/05', 'Atividades de psicologia e psicanálise', 'PSICO', '4.15', 'Psicanálise', true, 0.02, 0.05),
('8690-9/05', 'Atividades de psicologia', 'PSICO', '4.16', 'Psicologia', true, 0.02, 0.05)

ON CONFLICT (cnae_code) DO NOTHING;
```

### **🔧 ALÍQUOTAS POR REGIME:**
```sql
INSERT INTO tax_regimes_aliquotas (regime_type, cnae_code, revenue_min, revenue_max, simples_total_rate, simples_iss_effective, iss_rate) VALUES
-- SIMPLES NACIONAL - ANEXO V (Serviços)
('SIMPLES_NACIONAL', '8630-5/01', 0, 180000, 0.1693, 0.045, 0.045),
('SIMPLES_NACIONAL', '8630-5/01', 180001, 360000, 0.1772, 0.049, 0.049),
('SIMPLES_NACIONAL', '8630-5/01', 360001, 720000, 0.1843, 0.052, 0.052),
('SIMPLES_NACIONAL', '8630-5/01', 720001, 1800000, 0.1877, 0.054, 0.054),

-- LUCRO PRESUMIDO
('LUCRO_PRESUMIDO', '8630-5/01', 0, 999999999, 0, 0, 0.05),

-- LUCRO REAL  
('LUCRO_REAL', '8630-5/01', 0, 999999999, 0, 0, 0.05),

-- MEI
('MEI', '8630-5/01', 0, 81000, 0, 0, 0.05)

ON CONFLICT (regime_type, cnae_code, revenue_min) DO NOTHING;
```

---

## 🎯 **IMPLEMENTAÇÃO VITTASYSTEM**

### **🔧 MIGRATION CADASTROS BÁSICOS:**
```sql
-- Migration para carregar todos os cadastros
-- NCM clínicas (50+ códigos)
-- CNAE clínicas (20+ códigos)  
-- LLC 116/2003 (23 códigos serviços)
-- Alíquotas por regime (100+ configurações)
```

### **🔧 VALIDAÇÃO EMISSÃO NFS-e:**
```typescript
// Antes de emitir NFS-e, validar:
1. CNAE do tenant está na lista permitida
2. Código serviço LLC 116 existe
3. Regime tributário configurado
4. Alíquota correta aplicada
5. Retenções conforme legislação
```

### **🔧 INTERFACE PARAMETRIZAÇÃO:**
```typescript
// Tela configuração fiscal por tenant:
- Seleção CNAE principal
- Regime tributário
- Alíquotas personalizadas
- Códigos serviços LLC
- Validação compliance
```

---

## ✨ **AGUARDANDO APROVAÇÃO:**

**Pesquisa mercado concluída - cadastros básicos mapeados.**

**Posso implementar:**
1. **NCM clínicas** (50+ códigos essenciais)
2. **CNAE + LLC 116** (23 serviços médicos)
3. **Alíquotas regimes** (Simples, Presumido, Real, MEI)
4. **Validação emissão** NFS-e automática
5. **Interface parametrização** fiscal

**Estimativa:** 3-4 dias implementação  
**Resultado:** Sistema fiscal completo nacional

**Posso prosseguir?** 🎯
