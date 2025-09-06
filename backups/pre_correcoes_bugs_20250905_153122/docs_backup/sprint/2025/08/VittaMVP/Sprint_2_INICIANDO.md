# 🚀 SPRINT 2 INICIANDO: NFS-e + Assinatura Digital

**📅 Data Início**: 31 de Janeiro de 2025  
**⏱️ Duração**: 2 semanas  
**🎯 Objetivo**: Conformidade fiscal total + validade jurídica de contratos  
**👨‍💻 Executando**: HelixDev v2.0 (protocolo validado)

---

## 📋 **CONTEXTO PRÉ-SPRINT 2**

### **✅ BASE SÓLIDA ESTABELECIDA (Sprint 1)**
- **ASAAS Gateway**: ✅ PIX, Boleto, Cartão funcionando
- **Funil Kanban**: ✅ Drag & drop operacional
- **Infraestrutura**: ✅ Logging, error tracking, CI/CD
- **Tenant Modelo**: ✅ Configurado corretamente
- **Build System**: ✅ Vite + TypeScript 100% funcional

### **🎯 OBJETIVOS SPRINT 2**

#### **1. NFS-e Microserviço COMPLETO (Tier 1 - CRÍTICO)**
- **Microserviço Python FastAPI** com biblioteca nfselib
- **Multi-municípios** suportados (São Paulo, Rio, etc.)
- **Emissão automática** após confirmação pagamento ASAAS
- **Certificado digital** A1/A3 gerenciado pelo sistema
- **Retry automático** em falhas temporárias

#### **2. Assinatura Digital Contratos (Tier 2 - CRÍTICO)**
- **Integração Clicksign/ZapSign** para assinatura eletrônica
- **Fluxo automático**: orçamento aprovado → contrato → assinatura → financeiro
- **Dashboard** de contratos pendentes/assinados
- **Webhooks** processando confirmações de assinatura
- **Geração automática** de contas a receber pós-assinatura

---

## 🔧 **PLANO DE EXECUÇÃO TÉCNICA**

### **📍 FASE 1: Microserviço NFS-e (Semana 1)**

#### **Estrutura do Microserviço Python**
```
nfse-service/
├── app/
│   ├── main.py              # FastAPI app
│   ├── models/              # Pydantic models
│   ├── services/            # Business logic
│   ├── integrations/        # nfselib wrapper
│   └── routers/             # API endpoints
├── requirements.txt
├── Dockerfile
└── docker-compose.yml
```

#### **Migrações Banco de Dados**
```sql
-- Sprint 2 Migration: 20250131_sprint2_nfse_signatures.sql
Tables a criar:
✅ nfse_configurations (dados fiscal por tenant)
✅ nfse_emissions (registro de emissões)
✅ digital_signature_configurations (config assinatura)
✅ signature_requests (solicitações de assinatura)
```

### **📍 FASE 2: Assinatura Digital (Semana 2)**

#### **Backend Integration**
```typescript
Services a implementar:
✅ NFSeService.ts (integração microserviço)
✅ DigitalSignatureService.ts (Clicksign)
✅ ContractService.ts (geração contratos)
✅ Webhook endpoints (/api/webhooks/nfse, /api/webhooks/clicksign)
```

#### **Frontend Components**
```typescript
Components a criar:
✅ NFSeConfiguration (config certificado)
✅ ContractsDashboard (pendentes/assinados)
✅ SignatureStatus (acompanhamento)
✅ NFSeViewer (visualizar notas emitidas)
```

---

## 🛡️ **PROTOCOLO DE EXECUÇÃO (HelixDev v2.0)**

### **🔒 REGRAS OBRIGATÓRIAS**

#### **1. VALIDAÇÃO CONTÍNUA**
- [ ] ✅ **npm run build** após cada implementação major
- [ ] ✅ **Testar funcionalidade** antes de assumir sucesso
- [ ] ✅ **Verificar compatibilidade** browser para todas libs
- [ ] ✅ **Documentar problemas** encontrados

#### **2. CONFIRMAÇÃO PRÉVIA**
- [ ] ✅ **Consultar Visionário** para decisões arquiteturais
- [ ] ✅ **Validar abordagem** antes de implementar
- [ ] ✅ **Não pular etapas** sem aprovação explícita
- [ ] ✅ **Registrar issues** se não conseguir resolver

#### **3. TENANT MODELO OBRIGATÓRIO**
- [ ] ✅ **Usar sempre**: `00000000-0000-0000-0000-000000000001`
- [ ] ✅ **Inserir configurações** padrão neste tenant
- [ ] ✅ **Testar funcionalidades** com admin@demo.local
- [ ] ✅ **Replicar** configurações para novos tenants

---

## 🔬 **RESEARCH PRÉVIA - SPRINT 2**

### **📚 NFS-e - Pesquisa Comunidade**
```yaml
Library Validada: nfselib (Python)
Suporte: Multi-municípios brasileiros  
API: FastAPI (performance + docs automáticas)
Deploy: Docker container
Certificado: A1 (arquivo .pfx) gerenciado via banco
```

### **📚 Assinatura Digital - Pesquisa Comunidade**
```yaml
Providers Validados: Clicksign, ZapSign
Padrão: ICP-Brasil certificados
Webhooks: Confirmação automática de assinatura
Integração: REST API + webhooks
Documentos: PDF upload + download assinado
```

---

## 🎯 **CRITÉRIOS DE ACEITE DEFINIDOS**

### **✅ NFS-e Microserviço**
- [ ] Microserviço Python rodando em container Docker
- [ ] Emissão automática após confirmação ASAAS
- [ ] Suporte a 3+ municípios (São Paulo, Rio, mais 1)
- [ ] Interface para configuração de certificado digital
- [ ] Logs estruturados de todas as emissões
- [ ] Retry automático em falhas (3 tentativas)

### **✅ Assinatura Digital**
- [ ] Integração Clicksign/ZapSign 100% funcional
- [ ] Upload automático após aprovação de orçamento
- [ ] E-mail automático para signatários
- [ ] Webhook processando confirmações
- [ ] Dashboard contratos pendentes/assinados
- [ ] Geração automática contas a receber pós-assinatura

---

## 📊 **ENTREGÁVEIS PLANEJADOS**

### **Backend (Python + TypeScript)**
- [ ] **Microserviço NFS-e**: FastAPI + nfselib + Docker
- [ ] **NFSeService**: Integração completa microserviço
- [ ] **DigitalSignatureService**: Clicksign/ZapSign
- [ ] **Webhooks**: Endpoints para NFS-e e assinatura
- [ ] **Migrações**: Todas tabelas Sprint 2

### **Frontend (React + TypeScript)**
- [ ] **Configuração Fiscal**: Upload certificado, dados empresa
- [ ] **Dashboard Contratos**: Pendentes/assinados
- [ ] **Visualizador NFS-e**: Links e status
- [ ] **Notificações**: Documentos assinados

### **DevOps & Infrastructure**
- [ ] **Docker Compose**: NFS-e microserviço
- [ ] **Webhook URLs**: Configurados nos provedores
- [ ] **Certificados**: Storage seguro
- [ ] **Monitoring**: Health checks microserviços

---

## 🚨 **RISCOS IDENTIFICADOS E MITIGAÇÕES**

### **Riscos Técnicos**
- **nfselib instabilidade**: Wrapper próprio + fallbacks
- **Certificados expirados**: Alertas 30 dias antes
- **APIs externas down**: Queue retry + exponential backoff

### **Riscos de Integração**
- **Microserviço comunicação**: Health checks + circuit breaker
- **Webhooks perdidos**: Retry mechanism robusto
- **Environment differences**: Configuração por ambiente

---

## ⚡ **INÍCIO IMEDIATO AUTORIZADO**

**Visionário aprovou**: Sprint 2 com foco em conformidade fiscal total

**Próximas ações**:
1. **✅ Criar** estrutura microserviço Python
2. **✅ Implementar** migrações banco Sprint 2
3. **✅ Configurar** integração Clicksign
4. **✅ Testar** emissão NFS-e sandbox

**Metodologia**: **Protocolo HelixDev v2.0 validado** aplicado rigorosamente

---

**Status**: 🚀 **SPRINT 2 INICIANDO** - Base sólida + protocolo validado

**HelixDev v2.0** - **"Conformidade fiscal + Validade jurídica = Sistema enterprise-ready"** 📋⚡💎
