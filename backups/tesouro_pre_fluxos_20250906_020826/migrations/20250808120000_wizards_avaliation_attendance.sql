-- Migração para Wizards de Avaliação e Atendimento
-- Data: 2025-08-08
-- Descrição: Criação das tabelas para os wizards de avaliação e atendimento

-- Tabela para wizards de avaliação
CREATE TABLE IF NOT EXISTS wizard_avaliacoes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  wizard_id TEXT UNIQUE NOT NULL DEFAULT gen_random_uuid()::TEXT,
  
  -- Dados básicos
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'completed', 'cancelled')),
  current_step INTEGER NOT NULL DEFAULT 1,
  completed_steps INTEGER[] DEFAULT ARRAY[]::INTEGER[],
  
  -- Etapa 1: Seleção do Paciente
  patient_selection JSONB DEFAULT '{}'::JSONB,
  
  -- Etapa 2: Complementação do Cadastro
  complementary_data JSONB DEFAULT '{}'::JSONB,
  
  -- Etapa 3: Seleção do Tipo de Anamnese
  anamnesis_type JSONB DEFAULT '{}'::JSONB,
  
  -- Etapa 4: Preenchimento da Anamnese
  anamnesis_data JSONB DEFAULT '{}'::JSONB,
  
  -- Etapa 5: Abertura da Ficha de Avaliação
  evaluation_record JSONB DEFAULT '{}'::JSONB,
  
  -- Etapa 6: Avaliação Clínica via Odontograma
  odontogram_findings JSONB DEFAULT '[]'::JSONB,
  
  -- Etapa 7: Definição de Tratamentos
  treatment_plan JSONB DEFAULT '{}'::JSONB,
  
  -- Etapa 8: Geração de Orçamento
  budget_data JSONB DEFAULT '{}'::JSONB,
  
  -- Etapa 9: Conversão em Venda
  sale_conversion JSONB DEFAULT '{}'::JSONB,
  
  -- Etapa 10: Geração do Contrato
  contract_generation JSONB DEFAULT '{}'::JSONB,
  
  -- Etapa 11: Agendamento do 1º Procedimento
  procedure_scheduling JSONB DEFAULT '{}'::JSONB,
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Tabela para wizards de atendimento
CREATE TABLE IF NOT EXISTS wizard_atendimentos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  wizard_id TEXT UNIQUE NOT NULL DEFAULT gen_random_uuid()::TEXT,
  
  -- Dados básicos
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'completed', 'cancelled')),
  current_step INTEGER NOT NULL DEFAULT 1,
  completed_steps INTEGER[] DEFAULT ARRAY[]::INTEGER[],
  
  -- Referências
  patient_id UUID NOT NULL,
  dentist_id UUID NOT NULL,
  appointment_id UUID,
  
  -- Etapa 1: Revisão do Prontuário
  patient_history JSONB DEFAULT '{}'::JSONB,
  
  -- Etapa 2: Seleção do Procedimento do Dia
  selected_procedure JSONB DEFAULT '{}'::JSONB,
  
  -- Etapa 3: Registro do Atendimento
  attendance_record JSONB DEFAULT '{}'::JSONB,
  
  -- Etapa 4: Adição de Novo Tratamento (opcional)
  new_treatment JSONB DEFAULT '{}'::JSONB,
  
  -- Etapa 5: Verificação Financeira
  financial_verification JSONB DEFAULT '{}'::JSONB,
  
  -- Etapa 6: Encaminhamentos Pós-Atendimento
  post_attendance JSONB DEFAULT '{}'::JSONB,
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Tabela para fichas de avaliação
CREATE TABLE IF NOT EXISTS fichas_avaliacao (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  
  -- Referências
  patient_id UUID NOT NULL,
  dentist_id UUID NOT NULL,
  wizard_id UUID REFERENCES wizard_avaliacoes(id) ON DELETE SET NULL,
  
  -- Dados da avaliação
  evaluation_date DATE NOT NULL DEFAULT CURRENT_DATE,
  evaluation_type TEXT NOT NULL DEFAULT 'initial' CHECK (evaluation_type IN ('initial', 'follow_up', 'emergency', 'routine')),
  
  -- Anamnese
  chief_complaint TEXT,
  medical_history TEXT,
  allergies TEXT,
  medications TEXT,
  previous_treatments TEXT,
  family_history TEXT,
  social_history TEXT,
  
  -- Avaliação clínica
  clinical_findings TEXT,
  diagnosis TEXT,
  treatment_plan TEXT,
  
  -- Classificação
  urgency_level TEXT NOT NULL DEFAULT 'medium' CHECK (urgency_level IN ('low', 'medium', 'high', 'emergency')),
  follow_up_needed BOOLEAN DEFAULT false,
  follow_up_date DATE,
  
  -- Observações
  notes TEXT,
  
  -- Status
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'cancelled')),
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_wizard_avaliacoes_tenant_id ON wizard_avaliacoes(tenant_id);
CREATE INDEX IF NOT EXISTS idx_wizard_avaliacoes_status ON wizard_avaliacoes(status);
CREATE INDEX IF NOT EXISTS idx_wizard_avaliacoes_wizard_id ON wizard_avaliacoes(wizard_id);

CREATE INDEX IF NOT EXISTS idx_wizard_atendimentos_tenant_id ON wizard_atendimentos(tenant_id);
CREATE INDEX IF NOT EXISTS idx_wizard_atendimentos_status ON wizard_atendimentos(status);
CREATE INDEX IF NOT EXISTS idx_wizard_atendimentos_patient_id ON wizard_atendimentos(patient_id);
CREATE INDEX IF NOT EXISTS idx_wizard_atendimentos_dentist_id ON wizard_atendimentos(dentist_id);

CREATE INDEX IF NOT EXISTS idx_fichas_avaliacao_tenant_id ON fichas_avaliacao(tenant_id);
CREATE INDEX IF NOT EXISTS idx_fichas_avaliacao_patient_id ON fichas_avaliacao(patient_id);
CREATE INDEX IF NOT EXISTS idx_fichas_avaliacao_dentist_id ON fichas_avaliacao(dentist_id);
CREATE INDEX IF NOT EXISTS idx_fichas_avaliacao_evaluation_date ON fichas_avaliacao(evaluation_date);

-- Políticas RLS (Row Level Security)
ALTER TABLE wizard_avaliacoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE wizard_atendimentos ENABLE ROW LEVEL SECURITY;
ALTER TABLE fichas_avaliacao ENABLE ROW LEVEL SECURITY;

-- Políticas para wizard_avaliacoes
CREATE POLICY "Users can view their tenant wizard_avaliacoes"
  ON wizard_avaliacoes FOR SELECT
  TO authenticated
  USING (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid);

CREATE POLICY "Users can insert their tenant wizard_avaliacoes"
  ON wizard_avaliacoes FOR INSERT
  TO authenticated
  WITH CHECK (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid);

CREATE POLICY "Users can update their tenant wizard_avaliacoes"
  ON wizard_avaliacoes FOR UPDATE
  TO authenticated
  USING (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid)
  WITH CHECK (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid);

CREATE POLICY "Users can delete their tenant wizard_avaliacoes"
  ON wizard_avaliacoes FOR DELETE
  TO authenticated
  USING (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid);

-- Políticas para wizard_atendimentos
CREATE POLICY "Users can view their tenant wizard_atendimentos"
  ON wizard_atendimentos FOR SELECT
  TO authenticated
  USING (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid);

CREATE POLICY "Users can insert their tenant wizard_atendimentos"
  ON wizard_atendimentos FOR INSERT
  TO authenticated
  WITH CHECK (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid);

CREATE POLICY "Users can update their tenant wizard_atendimentos"
  ON wizard_atendimentos FOR UPDATE
  TO authenticated
  USING (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid)
  WITH CHECK (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid);

CREATE POLICY "Users can delete their tenant wizard_atendimentos"
  ON wizard_atendimentos FOR DELETE
  TO authenticated
  USING (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid);

-- Políticas para fichas_avaliacao
CREATE POLICY "Users can view their tenant fichas_avaliacao"
  ON fichas_avaliacao FOR SELECT
  TO authenticated
  USING (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid);

CREATE POLICY "Users can insert their tenant fichas_avaliacao"
  ON fichas_avaliacao FOR INSERT
  TO authenticated
  WITH CHECK (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid);

CREATE POLICY "Users can update their tenant fichas_avaliacao"
  ON fichas_avaliacao FOR UPDATE
  TO authenticated
  USING (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid)
  WITH CHECK (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid);

CREATE POLICY "Users can delete their tenant fichas_avaliacao"
  ON fichas_avaliacao FOR DELETE
  TO authenticated
  USING (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid);

-- Triggers para updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = timezone('utc'::text, now());
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_wizard_avaliacoes_updated_at
  BEFORE UPDATE ON wizard_avaliacoes
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_wizard_atendimentos_updated_at
  BEFORE UPDATE ON wizard_atendimentos
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_fichas_avaliacao_updated_at
  BEFORE UPDATE ON fichas_avaliacao
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Comentários nas tabelas
COMMENT ON TABLE wizard_avaliacoes IS 'Armazena dados dos wizards de avaliação clínica';
COMMENT ON TABLE wizard_atendimentos IS 'Armazena dados dos wizards de atendimento';
COMMENT ON TABLE fichas_avaliacao IS 'Armazena fichas de avaliação clínica estruturadas';

-- Comentários nas colunas principais
COMMENT ON COLUMN wizard_avaliacoes.wizard_id IS 'Identificador único do wizard para referência externa';
COMMENT ON COLUMN wizard_avaliacoes.current_step IS 'Etapa atual do wizard (1-11)';
COMMENT ON COLUMN wizard_avaliacoes.completed_steps IS 'Array das etapas já completadas';
COMMENT ON COLUMN wizard_avaliacoes.patient_selection IS 'Dados da etapa 1: seleção do paciente';
COMMENT ON COLUMN wizard_avaliacoes.complementary_data IS 'Dados da etapa 2: complementação do cadastro';
COMMENT ON COLUMN wizard_avaliacoes.anamnesis_type IS 'Dados da etapa 3: tipo de anamnese selecionado';
COMMENT ON COLUMN wizard_avaliacoes.anamnesis_data IS 'Dados da etapa 4: anamnese preenchida';
COMMENT ON COLUMN wizard_avaliacoes.evaluation_record IS 'Dados da etapa 5: ficha de avaliação';
COMMENT ON COLUMN wizard_avaliacoes.odontogram_findings IS 'Dados da etapa 6: achados do odontograma';
COMMENT ON COLUMN wizard_avaliacoes.treatment_plan IS 'Dados da etapa 7: plano de tratamento';
COMMENT ON COLUMN wizard_avaliacoes.budget_data IS 'Dados da etapa 8: orçamento gerado';
COMMENT ON COLUMN wizard_avaliacoes.sale_conversion IS 'Dados da etapa 9: conversão em venda';
COMMENT ON COLUMN wizard_avaliacoes.contract_generation IS 'Dados da etapa 10: geração de contrato';
COMMENT ON COLUMN wizard_avaliacoes.procedure_scheduling IS 'Dados da etapa 11: agendamento do procedimento';

COMMENT ON COLUMN fichas_avaliacao.evaluation_type IS 'Tipo de avaliação: initial, follow_up, emergency, routine';
COMMENT ON COLUMN fichas_avaliacao.urgency_level IS 'Nível de urgência: low, medium, high, emergency';
COMMENT ON COLUMN fichas_avaliacao.follow_up_needed IS 'Indica se é necessário retorno';

-- Inserir dados de exemplo para desenvolvimento (apenas se não existirem)
DO $$
BEGIN
  -- Verificar se já existe algum wizard de exemplo
  IF NOT EXISTS (SELECT 1 FROM wizard_avaliacoes LIMIT 1) THEN
    -- Inserir wizard de exemplo (será removido em produção)
    INSERT INTO wizard_avaliacoes (
      tenant_id,
      wizard_id,
      status,
      current_step,
      patient_selection
    ) VALUES (
      (SELECT id FROM tenants LIMIT 1),
      'wizard-exemplo-001',
      'draft',
      1,
      '{"patient_id": "", "patient_type": "scheduled"}'::JSONB
    );
  END IF;
END $$;
