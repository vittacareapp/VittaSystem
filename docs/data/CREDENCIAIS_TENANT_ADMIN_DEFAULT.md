# 🔐 CREDENCIAIS TENANT ADMIN DEFAULT

**Data de criação:** 09/01/2025  
**Status:** ✅ Ativo e Configurado

---

## 👤 **USUÁRIO PRINCIPAL**

### **Credenciais de Login:**
- **Email:** `admin@tenantdemo.local`
- **Senha:** `admin123`
- **Tenant:** Admin Tenant Default
- **Role:** `admin` (proprietário/administrador)

---

## 🏢 **DADOS DO TENANT**

### **Informações Principais:**
- **ID:** `00000000-0000-0000-0000-000000000001` (tenant "1")
- **Nome:** Admin Tenant Default
- **Email:** admin@tenantdemo.local
- **CNPJ:** 00000000000100
- **Plano:** Enterprise
- **Status:** Ativo

### **Limites Configurados:**
- **Dentistas:** 50
- **Pacientes:** 5.000
- **Agendamentos/mês:** 10.000

### **Configurações:**
- **Horário:** 24x7 (sempre ativo)
- **Onboarding:** ✅ Completo
- **2FA:** ❌ Desabilitado (padrão)
- **Notificações:** ✅ Email habilitado

---

## 🗄️ **ESTRUTURA DE DADOS**

### **Centros de Custo:**
1. **001** - Administrativo Admin
2. **002** - Configuração Admin

### **Plano de Contas:**
- **1** - ATIVO (sintética)
- **1.1** - ATIVO CIRCULANTE (sintética)  
- **1.1.1.001** - Caixa Geral Admin (analítica)
- **4** - RECEITAS (sintética)
- **4.1.1.001** - Receitas Admin (analítica)
- **5** - DESPESAS (sintética)
- **5.1.1.001** - Despesas Admin (analítica)

### **Conta Bancária:**
- **Nome:** Conta Admin Default
- **Banco:** 001 - Banco Admin
- **Agência:** 0001
- **Conta:** 0000001-1
- **Saldo:** R$ 100.000,00
- **Tipo:** Corrente (principal)

---

## 🎯 **FINALIDADE**

### **Usuário Master:**
- Administração completa do sistema
- Criação e gestão de novos tenants
- Configurações globais
- Ambiente de testes e desenvolvimento

### **Permissões Completas:**
- **Clínico:** Pacientes, Agenda, Odontograma, Tratamentos
- **Financeiro:** Contas, Vendas, Compras, Fluxo de Caixa
- **Gestão:** Usuários, Relatórios, Configurações, Auditoria

---

## 🚀 **COMO USAR**

1. **Acesse o sistema:** [URL_DA_APLICACAO]
2. **Digite as credenciais:**
   - Email: `admin@tenantdemo.local`
   - Senha: `admin123`
3. **Confirme o login:** Sistema deve reconhecer automaticamente o tenant
4. **Navegue:** Acesso completo a todos os módulos

---

## 🔧 **ADMINISTRAÇÃO**

### **Para criar novos tenants:**
1. Faça login como admin@tenantdemo.local
2. Acesse: **Configurações** → **Gestão de Tenants**
3. Clique em **"Novo Tenant"**
4. Preencha os dados e configure

### **Para gerenciar usuários:**
1. Acesse: **Configurações** → **Usuários**
2. Visualize todos os usuários do sistema
3. Gerencie permissões e acessos

---

## ⚠️ **IMPORTANTE**

- **Não altere** a senha padrão em produção sem documentar
- **Este tenant** é para administração, não para uso clínico
- **Backup regular** das configurações é recomendado
- **Logs de auditoria** são mantidos para este usuário

---

**🎯 Tenant configurado e pronto para uso administrativo!**
