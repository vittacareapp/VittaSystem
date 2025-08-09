# PROMPT DE CONTEXTO - RETOMADA INTEGRAÇÃO SUPABASE

**Data:** 08/01/2025  
**Responsável:** HelixDev v2.0  
**Sessão Anterior:** 29b4493f-46c2-4593-8507-798ff3134a46  
**Objetivo:** Finalizar migração Mock → Supabase com 180 serviços TUSS

---

## 🎯 **CONTEXTO CRÍTICO**

### **SITUAÇÃO ATUAL (08/01/2025 - 10:30)**
- ✅ **VittaCare 95% funcional** em modo mock
- ✅ **Supabase local ativo** (127.0.0.1:54321)
- ✅ **Seeds preparados** com 180 serviços TUSS
- ✅ **Migrations corrigidas** e prontas
- ❌ **Frontend ainda desconectado** do backend real
- ❌ **Console com erros 404/500** (APIs inexistentes)

### **PROBLEMA PRINCIPAL**
Sistema funciona perfeitamente em modo MOCK, mas precisa ser conectado ao Supabase local para eliminar dados fictícios e ativar multi-tenancy real.

---

## 🚨 **AÇÃO IMEDIATA PRIORITÁRIA**

### **FASE 1: APLICAR MIGRATIONS (15 min)**
```bash
cd /Users/edersonraminelli/Applications/VittaSystem

# 1. Reset completo do banco com seeds
supabase db reset

# 2. Verificar se 180 serviços foram carregados
psql postgresql://postgres:postgres@127.0.0.1:54322/postgres -c "
SELECT 
  specialty_category, 
  COUNT(*) as total_services 
FROM services 
WHERE tenant_id = '11111111-1111-1111-1111-111111111111' 
GROUP BY specialty_category 
ORDER BY total_services DESC;"

# 3. Verificar profissionais por especialidade
psql postgresql://postgres:postgres@127.0.0.1:54322/postgres -c "
SELECT specialty, COUNT(*) FROM profiles 
WHERE tenant_id = '11111111-1111-1111-1111-111111111111' 
AND role = 'professional' 
GROUP BY specialty;"
```

### **FASE 2: CORRIGIR BACKEND SERVICES (30 min)**
```typescript
// CRÍTICO: Corrigir src/services/clinicalService.ts
// PROBLEMA: Queries apontam para tabelas/colunas inexistentes

// ANTES (ERRO):
appointments.dentist → appointments.professional_id → profiles
quotes.customer → quotes.patient_id → patients
professionals → profiles (tabela renomeada)

// DEPOIS (CORRETO):
appointments.professional_id → profiles.id
quotes.patient_id → patients.id
Usar tabela 'profiles' ao invés de 'professionals'
```

### **FASE 3: ATIVAR MODO SUPABASE (15 min)**
```bash
# Verificar se .env.local existe com credenciais corretas
cat .env.local

# Se não existir, criar:
echo "VITE_SUPABASE_URL=http://127.0.0.1:54321
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43k" > .env.local

# Restart aplicação para ler .env.local
npm run dev
```

---

## 🔧 **ARQUIVOS CRÍTICOS PREPARADOS**

### **Migrations (100% prontas)**
```
supabase/migrations/
├── 20250101000000_bootstrap_updated_at_function.sql ✅
├── 20250804120621_late_sea.sql ✅  
├── 20250807203000_contracts_result_centers_audit.sql ✅
├── 20250808000001_complete_missing_tables.sql ✅
├── 20250808000002_insert_default_data.sql ✅
├── 20250808000003_complete_test_data.sql ✅
└── 20250808120000_wizards_avaliation_attendance.sql ✅
```

### **Seeds (180 serviços TUSS corrigidos)**
```
supabase/seed/demo/
├── 20250807_seed_demo.sql ✅
├── 20250808_complete_tuss_services.sql ✅ (specialty_category lowercase)
└── 20250808_robust_demo_data.sql ✅ (15 profissionais, 20 pacientes)
```

### **Backend Services (parcialmente corrigidos)**
```
src/services/financialService.ts ✅ getDashboardData() implementado
src/services/clinicalService.ts ❌ CRÍTICO - precisa correção
src/lib/supabase.ts ✅ fromTenant/withTenant helpers prontos
```

---

## 🚨 **ERROS ESPECÍFICOS A CORRIGIR**

### **1. ClinicalService.ts - Relações de Tabelas**
```typescript
// LINHA ~45: getAppointments()
// ERRO: .select('*, dentist:profiles(*)')
// CORRETO: .select('*, professional:profiles(*)')

// LINHA ~67: getProfessionals() 
// ERRO: .from('professionals')
// CORRETO: .from('profiles').eq('role', 'professional')

// LINHA ~89: createProfessional()
// ERRO: .insert(professional).into('professionals')
// CORRETO: .insert({...professional, role: 'professional'}).into('profiles')

// LINHA ~156: getQuotes()
// ERRO: .select('*, customer:customers(*)')
// CORRETO: .select('*, patient:patients(*)')

// LINHA ~178: getSales()
// ERRO: .select('*, customer:customers(*)')  
// CORRETO: .select('*, patient:patients(*)')
```

### **2. Schema Corrections Applied**
```sql
-- JÁ CORRIGIDO nos seeds:
services.specialty → services.specialty_category (lowercase)
services.price → services.reference_price
professionals → profiles (tabela unificada)
customers → patients (nome correto)
```

---

## 📊 **DADOS DEMO PREPARADOS**

### **Tenant Demo (ID: 11111111-1111-1111-1111-111111111111)**
```sql
-- 180 SERVIÇOS TUSS por especialidade:
Odontologia: 50 serviços (31101012 - 31148019)
Medicina: 40 serviços (10101012 - 10140015)  
Fisioterapia: 30 serviços (40101019 - 40130012)
Fonoaudiologia: 30 serviços (40301010 - 40330013)
Radiologia: 30 serviços (40901025 - 40930018)

-- 15 PROFISSIONAIS (3 por especialidade):
Odontologia: Ana Silva, Carlos Santos, Maria Oliveira
Medicina: João Ferreira, Patricia Lima, Roberto Costa
Fisioterapia: Fernanda Alves, Lucas Pereira, Camila Rocha
Fonoaudiologia: Ricardo Souza, Juliana Martins, Thiago Barbosa
Radiologia: Renata Cardoso, Marcos Silva, Beatriz Gomes

-- 20 PACIENTES com dados mascaráveis
-- 30 AGENDAMENTOS distribuídos
-- 5 CENTRO DE RESULTADOS por especialidade
-- 7 CENTROS DE CUSTO operacionais
-- 3 CONTAS BANCÁRIAS configuradas
```

---

## ✅ **CRITÉRIOS DE SUCESSO**

### **Técnicos**
- [ ] `supabase db reset` executado com sucesso
- [ ] Console browser sem erros 404/500
- [ ] Query `SELECT COUNT(*) FROM services` retorna 180
- [ ] APIs retornando dados reais (não mock)

### **Funcionais**
- [ ] Login → Dashboard carregando KPIs reais
- [ ] Tela Pacientes listando dados do banco
- [ ] Tela Profissionais mostrando 15 profissionais  
- [ ] Tela Serviços exibindo 180 serviços TUSS
- [ ] Agenda com agendamentos reais

### **Visual**
- [ ] Indicador "Modo DEMO" removido ou correto
- [ ] Dados consistentes em todas as telas
- [ ] Performance mantida (< 2s carregamento)

---

## 🔒 **PROTOCOLO DE SEGURANÇA**

### **Backup Disponível**
```bash
# Backup completo criado em:
backups/vittasystem-pre-tenant-demo-implementation-20250108-*

# Para rollback se necessário:
tar -xzf backups/vittasystem-pre-tenant-demo-implementation-*.tar.gz
```

### **Branch de Trabalho**
```bash
# Branch atual: feature/tenant-demo-complete
# Commit atual: 4dc8d0c Initial commit - VittaCare base structure

# Para continuar:
git status
git add .
git commit -m "Finalizar integração Supabase com 180 serviços TUSS"
```

---

## 📋 **CHECKLIST FINAL**

### **Antes de Iniciar**
- [ ] Supabase local rodando (supabase status)
- [ ] Frontend rodando (npm run dev) 
- [ ] Branch feature/tenant-demo-complete ativa
- [ ] Backup confirmado disponível

### **Durante Execução**
- [ ] Aplicar migrations com seeds
- [ ] Corrigir clinicalService.ts
- [ ] Testar APIs principais
- [ ] Verificar console sem erros

### **Validação Final**
- [ ] Todas telas carregando dados reais
- [ ] 180 serviços TUSS disponíveis
- [ ] Multi-tenancy funcionando
- [ ] Performance mantida

---

## 🚀 **COMANDO PARA PRÓXIMO CHAT**

```bash
# Execute imediatamente ao retomar:
cd /Users/edersonraminelli/Applications/VittaSystem
supabase status
npm run dev &
supabase db reset
```

---

**🎯 STATUS: PRONTO PARA EXECUÇÃO IMEDIATA**  
**⏱️ TEMPO ESTIMADO: 60 minutos**  
**🔥 PRIORIDADE: CRÍTICA**  
**📍 PRÓXIMA AÇÃO: Aplicar migrations e corrigir backend services**

---

**IMPORTANTE:** Este documento contém TUDO necessário para continuar sem perda de contexto. A integração Supabase está 90% pronta, faltando apenas as correções de backend e ativação do modo real.
