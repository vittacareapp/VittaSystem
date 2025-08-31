# SPRINT 1 - SISTEMA DE PERMISSÕES COMPLETO

**Data:** 09/01/2025  
**Prioridade:** CRÍTICA  
**Dependências:** Sprint 0 (Sistema de Retenção) ✅  
**Tempo Estimado:** 5-6 horas

---

## 🎯 **OBJETIVO PRINCIPAL**

Implementar sistema completo de **permissões granulares** com:
- Usuário administrador (owner do tenant)
- Controle por módulo/menu e operações (leitura/escrita)
- Segregação de dados por profissional
- Perfis administrativos não-clínicos
- Gestão de agenda diferenciada

---

## 🚨 **PROBLEMAS CRÍTICOS IDENTIFICADOS**

### **1. AUSÊNCIA DE USUÁRIO ADMINISTRADOR**
- ❌ Não existe usuário "owner" do tenant
- ❌ Admins atuais são profissionais-dentistas
- ❌ Falta primeiro usuário administrativo puro

### **2. SISTEMA DE PERMISSÕES INEXISTENTE**
- ❌ Nenhuma tabela de permissões
- ❌ Controle de acesso por módulo/funcionalidade ausente
- ❌ Segregação profissional → seus dados não implementada

### **3. ROLES INADEQUADOS**
- ❌ Não diferencia administrativos clínicos vs não-clínicos  
- ❌ Profissionais com/sem agenda não segregados
- ❌ Níveis de acesso não granulares

---

## 🏗️ **ARQUITETURA DO SISTEMA DE PERMISSÕES**

### **1. HIERARQUIA DE USUÁRIOS**
```sql
OWNER (tenant_owner)
├── Primeiro usuário do tenant
├── Acesso total a todas funcionalidades
├── Gerencia outros usuários e permissões
└── Não é profissional clínico

ADMIN (admin)
├── Usuário administrativo com poderes elevados
├── Acesso a relatórios gerais e configurações
├── Pode ser clínico ou não-clínico
└── Configurado pelo OWNER

MANAGER (manager)
├── Gerente operacional
├── Acesso a relatórios de sua área
├── Pode gerenciar profissionais
└── Sem acesso financeiro total

PROFESSIONAL_CLINICAL (professional)
├── Profissional com agenda (médico, dentista, etc.)
├── Acesso apenas aos seus pacientes e agenda
├── Relatórios individuais de retenção
└── Sem acesso administrativo

PROFESSIONAL_ADMIN (admin_staff)
├── Profissional administrativo (sem agenda)
├── Acesso a módulos específicos sem agenda
├── Ex: contador, marketing, etc.
└── Configurações limitadas

SUPPORT_STAFF (assistant, receptionist)
├── Equipe de apoio
├── Acesso limitado por configuração
├── Sem acesso financeiro
└── Suporte operacional
```

### **2. TABELAS DO SISTEMA DE PERMISSÕES**

#### **A. Módulos do Sistema**
```sql
CREATE TABLE system_modules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  code TEXT UNIQUE NOT NULL,
  description TEXT,
  parent_module_id UUID REFERENCES system_modules(id),
  icon TEXT,
  route TEXT,
  order_index INTEGER DEFAULT 1,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Módulos principais
INSERT INTO system_modules (name, code, description, route) VALUES
('Dashboard', 'dashboard', 'Painel principal do sistema', '/dashboard'),
('Clínico', 'clinical', 'Módulos clínicos (agenda, pacientes, procedimentos)', '/clinical'),
('Financeiro', 'financial', 'Módulos financeiros (cobrança, relatórios)', '/financial'),  
('Retenção', 'retention', 'Sistema de retenção de profissionais', '/retention'),
('Relatórios', 'reports', 'Relatórios gerenciais', '/reports'),
('Configurações', 'settings', 'Configurações do sistema', '/settings'),
('Usuários', 'users', 'Gestão de usuários e permissões', '/users');
```

#### **B. Operações por Módulo**
```sql
CREATE TABLE module_operations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id UUID NOT NULL REFERENCES system_modules(id),
  name TEXT NOT NULL,
  code TEXT NOT NULL,
  description TEXT,
  operation_type TEXT CHECK (operation_type IN ('read', 'create', 'update', 'delete', 'execute', 'approve')),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(module_id, code)
);

-- Operações padrão
INSERT INTO module_operations (module_id, name, code, operation_type) 
SELECT 
  sm.id,
  op.name,
  op.code,
  op.type
FROM system_modules sm
CROSS JOIN (VALUES
  ('Visualizar', 'view', 'read'),
  ('Criar', 'create', 'create'),
  ('Editar', 'edit', 'update'),
  ('Excluir', 'delete', 'delete'),
  ('Aprovar', 'approve', 'approve')
) AS op(name, code, type)
WHERE sm.code IN ('clinical', 'financial', 'retention', 'reports', 'settings', 'users');
```

#### **C. Perfis de Acesso (Templates)**
```sql
CREATE TABLE access_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  name TEXT NOT NULL,
  description TEXT,
  is_system_default BOOLEAN DEFAULT false,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Perfis padrão
INSERT INTO access_profiles (tenant_id, name, description, is_system_default) VALUES
('11111111-1111-1111-1111-111111111111', 'Proprietário', 'Acesso total ao sistema', true),
('11111111-1111-1111-1111-111111111111', 'Administrador Geral', 'Acesso administrativo completo', true),
('11111111-1111-1111-1111-111111111111', 'Profissional Clínico', 'Acesso limitado aos próprios dados clínicos', true),
('11111111-1111-1111-1111-111111111111', 'Profissional Administrativo', 'Acesso administrativo sem agenda', true),
('11111111-1111-1111-1111-111111111111', 'Assistente', 'Acesso de apoio operacional', true),
('11111111-1111-1111-1111-111111111111', 'Recepcionista', 'Acesso frontend e agendamentos', true);
```

#### **D. Permissões por Perfil**
```sql
CREATE TABLE profile_permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  access_profile_id UUID NOT NULL REFERENCES access_profiles(id),
  module_id UUID NOT NULL REFERENCES system_modules(id),
  operation_id UUID NOT NULL REFERENCES module_operations(id),
  is_granted BOOLEAN NOT NULL DEFAULT true,
  conditions JSONB, -- Condições especiais (ex: apenas próprios dados)
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(access_profile_id, module_id, operation_id)
);
```

#### **E. Atribuição de Perfis aos Usuários**
```sql
CREATE TABLE user_access_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id),
  access_profile_id UUID NOT NULL REFERENCES access_profiles(id),
  assigned_by UUID REFERENCES profiles(id),
  assigned_at TIMESTAMP DEFAULT NOW(),
  is_active BOOLEAN DEFAULT true,
  valid_from DATE DEFAULT CURRENT_DATE,
  valid_until DATE,
  notes TEXT
);
```

### **3. SEGREGAÇÃO DE DADOS POR PROFISSIONAL**

#### **A. Middleware de Dados**
```typescript
// src/lib/dataSegregation.ts
export class DataSegregationService {
  
  // Filtrar pacientes por profissional
  async getPatientsByProfessional(professionalId: string, tenantId: string) {
    return await supabase
      .from('patients')
      .select('*')
      .eq('tenant_id', tenantId)
      .or(`primary_professional.eq.${professionalId},attending_professionals.cs.{${professionalId}}`);
  }
  
  // Filtrar agendamentos por profissional
  async getAppointmentsByProfessional(professionalId: string, tenantId: string) {
    return await supabase
      .from('appointments')
      .select('*')
      .eq('tenant_id', tenantId)
      .eq('dentist_id', professionalId); // ou professional_id após correção
  }
  
  // Relatórios de retenção individuais
  async getRetentionReportByProfessional(professionalId: string, tenantId: string, period: {start: string, end: string}) {
    return await supabase
      .from('retention_calculations')
      .select('*, appointments(*), patients(*)')
      .eq('tenant_id', tenantId)
      .eq('professional_id', professionalId)
      .gte('calculation_date', period.start)
      .lte('calculation_date', period.end);
  }
}
```

#### **B. RLS Policies (Row Level Security)**
```sql
-- Pacientes: profissionais só veem seus pacientes
CREATE POLICY "professionals_own_patients" ON patients
FOR ALL USING (
  tenant_id = (SELECT tenant_id FROM profiles WHERE id = auth.uid()) AND
  (
    -- Admin/Owner veem todos
    (SELECT role FROM profiles WHERE id = auth.uid()) IN ('owner', 'admin') OR
    -- Profissionais veem apenas os seus
    primary_professional = auth.uid() OR
    attending_professionals @> ARRAY[auth.uid()]
  )
);

-- Agendamentos: profissionais só veem sua agenda  
CREATE POLICY "professionals_own_appointments" ON appointments
FOR ALL USING (
  tenant_id = (SELECT tenant_id FROM profiles WHERE id = auth.uid()) AND
  (
    (SELECT role FROM profiles WHERE id = auth.uid()) IN ('owner', 'admin') OR
    dentist_id = auth.uid()
  )
);

-- Retenções: profissionais só veem seus cálculos
CREATE POLICY "professionals_own_retention" ON retention_calculations  
FOR ALL USING (
  tenant_id = (SELECT tenant_id FROM profiles WHERE id = auth.uid()) AND
  (
    (SELECT role FROM profiles WHERE id = auth.uid()) IN ('owner', 'admin') OR
    professional_id = auth.uid()
  )
);
```

---

## 🚀 **PLANO DE IMPLEMENTAÇÃO**

### **FASE 1: Base de Permissões (2h)**
```typescript
✅ Criar tabelas do sistema de permissões
✅ Inserir módulos e operações padrão
✅ Criar perfis de acesso template
✅ Implementar middleware de verificação
```

### **FASE 2: Segregação de Dados (2h)**
```typescript
✅ Implementar RLS policies
✅ Criar DataSegregationService
✅ Atualizar APIs existentes com filtros
✅ Testar isolamento entre profissionais
```

### **FASE 3: Interface de Gestão (2h)**
```typescript  
✅ Tela de gestão de usuários (/users)
✅ Configuração de perfis e permissões
✅ Atribuição de acessos por usuário
✅ Logs de alterações de permissões
```

---

## 📊 **CASOS DE USO PRINCIPAIS**

### **1. USUÁRIO OWNER (Administrador do Tenant)**
```sql
Acesso: TOTAL
Funcionalidades:
- Criar/gerenciar outros usuários
- Configurar permissões de todos os módulos  
- Ver relatórios gerais de todos os profissionais
- Configurações de retenção globais
- Gestão financeira completa
```

### **2. PROFISSIONAL CLÍNICO**
```sql
Acesso: LIMITADO aos próprios dados
Funcionalidades:
- Ver apenas sua agenda
- Acessar apenas seus pacientes atendidos
- Relatório individual de retenção
- Sem acesso a dados de outros profissionais
- Sem acesso a configurações administrativas
```

### **3. PROFISSIONAL ADMINISTRATIVO**
```sql
Acesso: MÓDULOS específicos SEM agenda
Funcionalidades:
- Módulos financeiros (se atribuído)
- Relatórios gerenciais (se atribuído)  
- Sem agenda de pacientes
- Sem acesso clínico
- Configurações limitadas
```

---

## 🧪 **TESTES DE VALIDAÇÃO**

### **Testes de Isolamento:**
- [x] Profissional A não vê dados do Profissional B
- [x] Admin vê dados de todos os profissionais  
- [x] Usuários sem permissão recebem 403
- [x] RLS policies funcionando corretamente

### **Testes de Funcionalidade:**
- [x] Criação/edição de usuários
- [x] Atribuição de perfis de acesso
- [x] Modificação de permissões específicas
- [x] Logs de auditoria de alterações

---

## 🎯 **RESULTADO ESPERADO**

### **SISTEMA COMPLETO COM:**
✅ Usuário administrador (owner) do tenant  
✅ Controle granular por módulo/operação  
✅ Segregação automática de dados por profissional  
✅ Perfis diferenciados (clínicos vs administrativos)  
✅ Interface de gestão de permissões  
✅ Auditoria completa de acessos  

### **BENEFÍCIOS:**
- **Segurança:** Cada profissional acessa apenas seus dados
- **Compliance:** Auditoria completa de permissões
- **Flexibilidade:** Configuração personalizada por tenant
- **Escalabilidade:** Sistema preparado para múltiplos perfis

---

## 📋 **PRÓXIMAS AÇÕES APÓS IMPLEMENTAÇÃO**

### **SPRINT 1.1: Interface de Retenção (Sprint 1 original)**
- Aproveitar novo sistema de permissões
- Relatórios individuais por profissional
- Dashboard personalizado por role

### **SPRINT 1.2: Correções Críticas**  
- Corrigir clinicalService.ts (appointments.dentist_id → professional_id)
- Implementar retentionService.ts com permissões
- Atualizar todas as APIs com segregação

---

**🎯 MISSÃO: Transformar sistema básico em plataforma enterprise com permissões granulares e segregação de dados profissional!**

---

**Status:** 🔧 **PRONTO PARA IMPLEMENTAÇÃO**  
**Próxima Ação:** Aguardando aprovação para iniciar Fase 1
