# PLANO DE IMPLEMENTAÇÃO - TENANT DEMO COMPLETO
**Data:** 08/01/2025  
**Responsável:** HelixDev v2.0  
**Objetivo:** Eliminar dados mock e implementar tenant demo funcional com 180 serviços TUSS

## 🎯 ESCOPO DA SPRINT

### Fase 1: Correção de Erros Backend (1h)
- [x] **Backup criado:** `vittasystem-pre-tenant-demo-implementation-20250108-*`
- [ ] Corrigir função `getDashboardData` faltante no FinancialService
- [ ] Alinhar tabelas: `professionals` → `profiles`, `customers` → `patients`
- [ ] Corrigir queries com relações inexistentes
- [ ] Implementar helpers `fromTenant()`/`withTenant()` em todos serviços

### Fase 2: Dados TUSS Completos (2h)
- [ ] Expandir seed com 180 serviços TUSS (atualmente ~141)
- [ ] Classificar serviços por especialidade/centro de resultado
- [ ] Implementar tabela `service_classifications` com mapeamento TUSS
- [ ] Validar integridade dos códigos TUSS/CBHPM

### Fase 3: Tenant Demo Robusto (2h)
- [ ] Profissionais por especialidade (5 tipos: odonto, médico, fisio, fono, radio)
- [ ] Pacientes de teste com dados mascaráveis
- [ ] Agenda com 20+ agendamentos distribuídos
- [ ] Categorias financeiras completas
- [ ] Centros de custo por especialidade

### Fase 4: Contratos e Templates (1h)
- [ ] Templates de contrato para 5 especialidades
- [ ] RPC `generate_contract_from_template`
- [ ] Estrutura para aditivos contratuais
- [ ] Centro de resultados por TUSS

### Fase 5: Eliminação Mock Mode (1h)
- [ ] Configurar .env.local com Supabase local
- [ ] Remover todos hardcodes `tenant_id: '1'`
- [ ] Implementar indicador DEMO visual
- [ ] Testes end-to-end no tenant demo

## 🔧 DETALHAMENTO TÉCNICO

### Correções de Backend Urgentes
```typescript
// FinancialService.getDashboardData() - FALTANTE
static async getDashboardData() {
  const kpis = await this.getDashboardKPIs();
  const charts = await this.getMonthlyRevenueExpenses();
  return { ...kpis, revenueChart: charts };
}

// Alinhar relações de tabelas
// appointments.dentist → appointments.professional_id → profiles
// quotes.customer → quotes.patient_id → patients
```

### Expansão TUSS (180 serviços)
```sql
-- Serviços por especialidade
INSERT INTO services (tenant_id, tuss_code, name, specialty, price, active)
VALUES 
  -- ODONTOLOGIA (40 serviços)
  ('11111111-1111-1111-1111-111111111111', '31101012', 'Consulta odontológica', 'ODONTOLOGIA', 80.00, true),
  -- MEDICINA (50 serviços)  
  ('11111111-1111-1111-1111-111111111111', '10101012', 'Consulta médica', 'MEDICINA', 120.00, true),
  -- FISIOTERAPIA (30 serviços)
  ('11111111-1111-1111-1111-111111111111', '40101019', 'Sessão de fisioterapia', 'FISIOTERAPIA', 90.00, true),
  -- FONOAUDIOLOGIA (30 serviços)
  ('11111111-1111-1111-1111-111111111111', '40301010', 'Terapia fonoaudiológica', 'FONOAUDIOLOGIA', 85.00, true),
  -- RADIOLOGIA (30 serviços)
  ('11111111-1111-1111-1111-111111111111', '40901025', 'Radiografia simples', 'RADIOLOGIA', 150.00, true);
```

### Centro de Resultados
```sql
-- Classificação automática por TUSS
INSERT INTO result_centers (tenant_id, code, name, specialty)
SELECT DISTINCT 
  '11111111-1111-1111-1111-111111111111',
  CONCAT('RC_', specialty),
  CONCAT('Centro ', specialty),
  specialty
FROM services WHERE tenant_id = '11111111-1111-1111-1111-111111111111';
```

## 🚨 CRITÉRIOS DE SUCESSO
1. **Zero erros 404** no console do navegador
2. **Dados reais** em todas as telas (sem "Carregando..." permanente)
3. **Tenant isolado** funcionando com RLS
4. **180 serviços TUSS** classificados e disponíveis
5. **5 especialidades** com profissionais, templates e centros

## 🔒 PROTOCOLO DE SEGURANÇA
- Backup realizado ✅
- Branch de trabalho: `feature/tenant-demo-complete`
- Rollback disponível via backup
- Testes incrementais após cada fase

## 📋 ENTREGÁVEIS
- [ ] Supabase local com schema completo
- [ ] Seed com tenant demo robusto
- [ ] Frontend conectado (zero mock)
- [ ] 180 serviços TUSS funcionais
- [ ] Documentação atualizada

---
**Status:** 🟡 AGUARDANDO APROVAÇÃO PARA EXECUÇÃO
