# 🔐 ASAAS Sandbox - Configuração Oficial

**📅 Data**: Janeiro 2025  
**🎯 Sprint**: Sprint 1 - ASAAS Gateway Integration  
**🔒 Ambiente**: SANDBOX (desenvolvimento e testes)

---

## 🏗️ **CONFIGURAÇÃO OFICIAL ASAAS SANDBOX**

### **🔑 Chave API Fornecida (Sandbox)**
```bash
# ASAAS Sandbox Key (development/staging)
ASAAS_API_KEY=$aact_hmlg_000MzkwODA2MWY2OGM3MWRlMDU2NWM3MzJlNzZmNGZhZGY6OjA2MjU2MjVkLTZmNTgtNDQ1NS04ZmFjLWVmYmUyYTBhNWM3Yjo6JGFhY2hfNTdiNDQ0N2ItM2FjYi00NmM1LTlkMmQtNjc4ZTVmNzVhZWY4
```

### **🌐 URLs de Ambiente**
```bash
# Sandbox Environment
ASAAS_ENVIRONMENT=sandbox
ASAAS_BASE_URL=https://sandbox.asaas.com/api/v3

# Webhook URL (desenvolvimento local com ngrok)
ASAAS_WEBHOOK_URL=https://your-ngrok-tunnel.ngrok.io/api/webhooks/asaas
```

---

## 🚀 **SETUP PARA SPRINT 1**

### **1. Configuração Local (.env)**
```bash
# Copiar para seu arquivo .env local:
ASAAS_API_KEY=$aact_hmlg_000MzkwODA2MWY2OGM3MWRlMDU2NWM3MzJlNzZmNGZhZGY6OjA2MjU2MjVkLTZmNTgtNDQ1NS04ZmFjLWVmYmUyYTBhNWM3Yjo6JGFhY2hfNTdiNDQ0N2ItM2FjYi00NmM1LTlkMmQtNjc4ZTVmNzVhZWY4
ASAAS_ENVIRONMENT=sandbox
ASAAS_WEBHOOK_URL=https://your-ngrok-tunnel.ngrok.io/api/webhooks/asaas
```

### **2. Teste de Conectividade**
```bash
# Testar API ASAAS (Sprint 1)
curl -X GET "https://sandbox.asaas.com/api/v3/customers" \
  -H "access_token: $aact_hmlg_000MzkwODA2MWY2OGM3MWRlMDU2NWM3MzJlNzZmNGZhZGY6OjA2MjU2MjVkLTZmNTgtNDQ1NS04ZmFjLWVmYmUyYTBhNWM3Yjo6JGFhY2hfNTdiNDQ0N2ItM2FjYi00NmM1LTlkMmQtNjc4ZTVmNzVhZWY4"

# Resposta esperada: JSON com lista de customers (pode estar vazio)
```

---

## 🏥 **CONFIGURAÇÃO NO TENANT MODELO**

### **Inserir Configuração Padrão**
```sql
-- Executar quando implementar Sprint 1
INSERT INTO payment_gateway_configurations (
  tenant_id,
  provider,
  api_key_sandbox,
  environment,
  default_payment_methods,
  auto_emit_nfse,
  active
) VALUES (
  '00000000-0000-0000-0000-000000000001', -- Tenant modelo CORRETO
  'asaas',
  '$aact_hmlg_000MzkwODA2MWY2OGM3MWRlMDU2NWM3MzJlNzZmNGZhZGY6OjA2MjU2MjVkLTZmNTgtNDQ1NS04ZmFjLWVmYmUyYTBhNWM3Yjo6JGFhY2hfNTdiNDQ0N2ItM2FjYi00NmM1LTlkMmQtNjc4ZTVmNzVhZWY4',
  'sandbox',
  ARRAY['PIX', 'BOLETO', 'CREDIT_CARD'],
  false, -- Sandbox não emite NFS-e real
  true
) ON CONFLICT (tenant_id, provider) DO UPDATE SET
  api_key_sandbox = EXCLUDED.api_key_sandbox,
  updated_at = NOW();
```

---

## 📋 **FUNCIONALIDADES ASAAS DISPONÍVEIS**

### **✅ PIX (Sandbox)**
- Geração de QR Code instantâneo
- Copia e cola PIX
- Simulação de pagamento
- Webhook de confirmação

### **✅ Boleto Bancário (Sandbox)**
- Geração de boleto PDF
- URL para visualização
- Código de barras
- Simulação de pagamento

### **✅ Cartão de Crédito (Sandbox)**
- Link de pagamento
- Parcelamento até 12x
- Simulação de transação
- Webhook de confirmação

---

## 🔗 **DOCUMENTAÇÃO ASAAS**

### **API Documentation**
- 📖 **Docs**: https://docs.asaas.com/
- 🧪 **Sandbox**: https://sandbox.asaas.com/
- 🔧 **Postman**: Collection oficial disponível

### **Webhooks Suportados**
```yaml
Eventos de Pagamento:
- PAYMENT_CREATED
- PAYMENT_AWAITING_PAYMENT  
- PAYMENT_RECEIVED
- PAYMENT_CONFIRMED
- PAYMENT_OVERDUE
- PAYMENT_DELETED
- PAYMENT_RESTORED
- PAYMENT_REFUNDED
```

---

## 🧪 **TESTES DISPONÍVEIS (Sprint 1)**

### **PIX Sandbox**
```bash
# Simular pagamento PIX aprovado
curl -X POST "https://sandbox.asaas.com/api/v3/payments/pay_123456789/pixSimulate" \
  -H "access_token: [sua-chave]"
```

### **Boleto Sandbox**
```bash
# Simular pagamento boleto
curl -X POST "https://sandbox.asaas.com/api/v3/payments/pay_123456789/simulateReceive" \
  -H "access_token: [sua-chave]"
```

---

## ⚠️ **SEGURANÇA E BOAS PRÁTICAS**

### **🔒 Proteção da Chave**
```bash
# ✅ CORRETO - no arquivo .env (ignorado pelo git)
ASAAS_API_KEY=$aact_hmlg_000MzkwODA2MWY2OGM3MWRlMDU2NWM3MzJlNzZmNGZhZGY6OjA2MjU2MjVkLTZmNTgtNDQ1NS04ZmFjLWVmYmUyYTBhNWM3Yjo6JGFhY2hfNTdiNDQ0N2ItM2FjYi00NmM1LTlkMmQtNjc4ZTVmNzVhZWY4

# ❌ NUNCA FAZER - commitar chave no código
const API_KEY = "$aact_hmlg_000..."; // NUNCA!
```

### **🌍 Environment URLs**
```yaml
Sandbox (development): https://sandbox.asaas.com/api/v3
Production (quando aprovado): https://api.asaas.com/v3
```

---

## 🎯 **STATUS PARA SPRINT 1**

### **✅ PRONTO PARA USAR**
- [x] ✅ Chave API sandbox fornecida
- [x] ✅ Documentação completa
- [x] ✅ Tenant modelo identificado corretamente
- [ ] ⏳ Implementar AsaasService (Sprint 1)
- [ ] ⏳ Configurar webhooks (Sprint 1)

### **📋 Next Steps Sprint 1**
1. Implementar `src/services/AsaasService.ts`
2. Criar tabelas `payment_gateway_configurations` e `payment_transactions`
3. Configurar webhook endpoint `/api/webhooks/asaas`
4. Testar PIX, Boleto e Cartão no sandbox
5. Integrar com funil de vendas Kanban

---

**🎯 ASAAS Sandbox configurado e pronto para Sprint 1**

**Status**: ✅ **CONFIGURATION READY** - Pode iniciar desenvolvimento ASAAS imediatamente.

---

**HelixDev v2.0** - Preparação Perfeita para Execução 🎯⚡
