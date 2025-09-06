# Guia de Environment Variables - VittaSystem MVP

**📅 Data**: Janeiro 2025  
**🎯 Objetivo**: Documentação completa das variáveis de ambiente  
**🔒 Segurança**: Arquivo `.env` deve ser criado localmente (não commitado)

---

## 🏗️ **SETUP INICIAL**

### **1. Criar arquivo .env local**
```bash
# Copiar template e preencher valores
cp .env.template .env

# Editar com suas configurações
nano .env
```

### **2. Variáveis Obrigatórias (Desenvolvimento)**
```bash
# Básicas - OBRIGATÓRIAS
NODE_ENV=development
LOG_LEVEL=debug

# Supabase Local - OBRIGATÓRIAS  
VITE_SUPABASE_URL=http://127.0.0.1:54321
VITE_SUPABASE_ANON_KEY=[sua-chave-anon-local]
SUPABASE_SERVICE_ROLE_KEY=[sua-chave-service-role-local]

# App Config - OBRIGATÓRIAS
VITE_APP_NAME=VittaSystem
VITE_APP_VERSION=2.1.0-mvp

# Tenant Modelo - OBRIGATÓRIAS ⚠️ CORRIGIDO
TENANT_MODELO_ID=00000000-0000-0000-0000-000000000001
TENANT_MODELO_ADMIN_EMAIL=admin@demo.local
```

---

## 🚀 **CONFIGURAÇÕES POR SPRINT**

### **Sprint 0 - Infraestrutura** ✅
```bash
# Logging e Monitoring
LOG_LEVEL=debug
SENTRY_DSN=https://your-sentry-dsn # Opcional em dev
DEBUG_MODE=true
VITE_DEV_TOOLS=true
```

### **Sprint 1 - ASAAS Gateway** ⏳
```bash
# ASAAS Sandbox (desenvolvimento)
ASAAS_API_KEY=your-asaas-sandbox-key
ASAAS_ENVIRONMENT=sandbox
ASAAS_WEBHOOK_URL=https://your-ngrok-url.com/api/webhooks/asaas

# ASAAS Production (produção)
ASAAS_API_KEY=your-asaas-production-key
ASAAS_ENVIRONMENT=production
ASAAS_WEBHOOK_URL=https://vittasystem.com/api/webhooks/asaas
```

### **Sprint 2 - NFS-e e Assinatura** ⏳
```bash
# NFS-e Microservice
NFSE_SERVICE_URL=http://localhost:8001
NFSE_SERVICE_API_KEY=local-dev-key

# Clicksign/ZapSign
CLICKSIGN_API_KEY=your-clicksign-key
CLICKSIGN_ENVIRONMENT=sandbox
CLICKSIGN_WEBHOOK_URL=https://your-app.com/api/webhooks/clicksign
```

### **Sprint 3-6 - Funcionalidades Avançadas** ⏳
```bash
# Security (produção)
JWT_SECRET=your-super-secret-jwt-token-with-at-least-32-characters
ENCRYPTION_KEY=your-32-character-encryption-key-here

# Performance
VITE_MOCK_MODE=false
```

---

## 🔒 **SEGURANÇA DAS ENVIRONMENT VARIABLES**

### **❌ NUNCA COMMITAR**
- Arquivo `.env` está no `.gitignore`
- **JAMAIS** adicionar chaves reais ao git
- Usar `.env.template` apenas como referência

### **✅ ONDE ARMAZENAR CHAVES REAIS**

#### **Desenvolvimento Local**
```bash
# .env (ignorado pelo git)
ASAAS_API_KEY=real-sandbox-key-here
CLICKSIGN_API_KEY=real-clicksign-key-here
```

#### **Staging/Produção**
```bash
# Netlify Environment Variables
ASAAS_API_KEY=production-key-via-netlify-ui
SENTRY_DSN=production-dsn-via-netlify-ui
# etc...
```

---

## 🏥 **TENANT MODELO CONFIGURAÇÃO**

### **Tenant ID Fixo - CORRIGIDO**
```bash
TENANT_MODELO_ID=00000000-0000-0000-0000-000000000001
```

**⚠️ IMPORTANTE**: Este ID **NUNCA** deve mudar. É a referência para todas as configurações padrão.

**🚨 HISTÓRICO DE CORREÇÃO**: 
- ❌ ID Anterior (INCORRETO): `11111111-1111-1111-1111-111111111111`
- ✅ ID Atual (CORRETO): `00000000-0000-0000-0000-000000000001`
- 📅 Corrigido em: Janeiro 2025 (Sprint 0 MVP)

### **Dados Padrão no Tenant Modelo**
Todas as configurações adicionadas pelas sprints devem ser inseridas neste tenant:

```sql
-- Exemplo: Sprint 1 - Configuração ASAAS padrão
INSERT INTO payment_gateway_configurations (
  tenant_id,
  provider,
  default_payment_methods,
  auto_emit_nfse
) VALUES (
  '00000000-0000-0000-0000-000000000001', -- Tenant modelo
  'asaas',
  ARRAY['PIX', 'BOLETO', 'CREDIT_CARD'],
  false -- Sandbox não emite NFS-e real
);
```

### **Replicação para Novos Tenants**
```sql
-- Função para copiar configurações do modelo
CREATE OR REPLACE FUNCTION copy_model_tenant_config(new_tenant_id UUID)
RETURNS void AS $$
BEGIN
  -- Copiar configurações de gateway
  INSERT INTO payment_gateway_configurations (
    tenant_id, provider, default_payment_methods, auto_emit_nfse
  )
  SELECT 
    new_tenant_id, provider, default_payment_methods, auto_emit_nfse
  FROM payment_gateway_configurations 
  WHERE tenant_id = '00000000-0000-0000-0000-000000000001';
  
  -- Copiar outras configurações conforme novas sprints...
  
END;
$$ LANGUAGE plpgsql;
```

---

## 🔧 **VALIDAÇÃO DE CONFIGURAÇÃO**

### **Startup Validation**
O sistema valida automaticamente no startup:

```typescript
// src/lib/config.ts
const config = loadAndValidateConfig();

// Logs de confirmação:
// ✅ Environment configuration validated
// ✅ Supabase connection confirmed  
// ✅ Tenant modelo accessible
```

### **Health Check Endpoint**
```typescript
// GET /api/health
{
  "status": "healthy",
  "environment": "development",
  "dependencies": {
    "supabase": "connected",
    "tenantModelo": "accessible",
    "asaas": "configured", // Sprint 1+
    "nfse": "configured"   // Sprint 2+
  },
  "timestamp": "2025-01-31T13:55:00Z"
}
```

---

## 📋 **CHECKLIST DE CONFIGURAÇÃO**

### **Desenvolvimento Local**
- [ ] Docker Desktop rodando
- [ ] Supabase local ativo (`supabase start`)
- [ ] Arquivo `.env` criado com chaves locais
- [ ] Tenant modelo acessível (admin@demo.local)

### **Deploy Staging**
- [ ] Netlify environment variables configuradas
- [ ] Webhook URLs apontando para staging
- [ ] Chaves sandbox configuradas (ASAAS, Clicksign)

### **Deploy Produção**
- [ ] Todas as chaves production configuradas
- [ ] SSL certificate válido
- [ ] Monitoring (Sentry) ativo
- [ ] Backup strategy implementada

---

## 🚨 **TROUBLESHOOTING COMUM**

### **Erro: "Invalid environment configuration"**
```bash
# Verificar se todas as variáveis obrigatórias estão preenchidas
npm run dev

# Se der erro, verificar no console quais estão faltando:
# ❌ Environment Configuration Errors:
#   • VITE_SUPABASE_URL: Required
#   • VITE_SUPABASE_ANON_KEY: Required
```

### **Erro: "Supabase connection failed"**
```bash
# Verificar se Supabase local está rodando
supabase status

# Se não estiver:
supabase start
```

### **Erro: "Tenant modelo not found"**
```bash
# Verificar se tenant modelo existe
supabase db reset --local
# Isso reaplica todas as migrações e seeds
```

---

**🎯 Configuração correta = Sprint 0 completa = Base sólida para MVP COMPLETO**

**Status**: Documentação completa - Pronta para uso nas próximas sprints.
