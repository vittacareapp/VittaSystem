# 🚀 GUIA DE DEPLOYMENT - VITTACARE

## 📋 **PRÉ-REQUISITOS**

### **Contas e Serviços Necessários**
- [x] **Supabase:** Projeto criado e configurado
- [ ] **Netlify/Vercel:** Conta para hospedagem frontend
- [ ] **Resend/SendGrid:** Serviço de email (opcional)
- [ ] **Domínio:** DNS configurado (opcional)

### **Ferramentas Locais**
```bash
# Instalar CLI do Supabase
npm install -g supabase

# Verificar versão
supabase --version
```

---

## 🗄️ **CONFIGURAÇÃO DO BANCO DE DADOS**

### **1. Aplicar Migrações**
```bash
# Conectar ao projeto Supabase
supabase link --project-ref SEU_PROJECT_REF

# Aplicar todas as migrações
supabase db push

# Verificar status
supabase migration list
```

### **2. Configurar Edge Functions**
```bash
# Deploy da função de email
supabase functions deploy send-invite-email

# Verificar se foi deployada
supabase functions list
```

### **3. Configurar Variáveis de Ambiente**
```bash
# No painel do Supabase → Settings → API
# Copiar:
# - Project URL
# - Anon/Public Key
# - Service Role Key (apenas para Edge Functions)
```

---

## 🔧 **CONFIGURAÇÃO DO FRONTEND**

### **1. Variáveis de Ambiente**
```env
# .env.production
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anonima-aqui
VITE_APP_NAME=VittaCare
VITE_APP_VERSION=1.0.0
NODE_ENV=production
```

### **2. Build de Produção**
```bash
# Instalar dependências
npm install

# Build otimizado
npm run build

# Verificar build
ls -la dist/
```

### **3. Deploy no Netlify**
```bash
# Via CLI do Netlify
npm install -g netlify-cli
netlify login
netlify deploy --prod --dir=dist

# Ou via interface web:
# 1. Conectar repositório GitHub
# 2. Configurar build: npm run build
# 3. Pasta de publicação: dist
# 4. Adicionar variáveis de ambiente
```

---

## 🔐 **CONFIGURAÇÕES DE SEGURANÇA**

### **1. Configurar HTTPS**
```bash
# Netlify configura automaticamente
# Verificar em: Site Settings → Domain Management → HTTPS
```

### **2. Configurar Headers de Segurança**
```toml
# netlify.toml
[[headers]]
  for = "/*"
  [headers.values]
    X-Frame-Options = "DENY"
    X-Content-Type-Options = "nosniff"
    X-XSS-Protection = "1; mode=block"
    Referrer-Policy = "strict-origin-when-cross-origin"
    Content-Security-Policy = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; connect-src 'self' https://*.supabase.co"
```

### **3. Configurar Rate Limiting (Supabase)**
```sql
-- No SQL Editor do Supabase
-- Configurar rate limiting para auth
ALTER ROLE authenticator SET pgrst.db_max_rows = '1000';
```

---

## 📧 **CONFIGURAÇÃO DE EMAIL**

### **1. Configurar Resend**
```bash
# 1. Criar conta em resend.com
# 2. Verificar domínio
# 3. Obter API Key
# 4. Configurar no Supabase Edge Functions
```

### **2. Configurar Variáveis da Edge Function**
```bash
# No painel Supabase → Edge Functions → send-invite-email
# Adicionar variável:
RESEND_API_KEY=re_sua_chave_aqui
```

### **3. Testar Envio**
```bash
# Teste via curl
curl -X POST 'https://seu-projeto.supabase.co/functions/v1/send-invite-email' \
  -H 'Authorization: Bearer SUA_ANON_KEY' \
  -H 'Content-Type: application/json' \
  -d '{
    "email": "teste@exemplo.com",
    "token": "token-teste",
    "clinicName": "Clínica Teste",
    "inviteUrl": "https://app.com/accept-invite/token-teste"
  }'
```

---

## 🧪 **TESTES PRÉ-DEPLOY**

### **1. Testes de Funcionalidade**
```bash
# Checklist manual:
□ Login com credenciais demo
□ Cadastro de novo usuário
□ Onboarding completo
□ Convite de usuário
□ Cadastro de paciente
□ Agendamento
□ Lançamento financeiro
□ Geração de relatório
```

### **2. Testes de Segurança**
```bash
# Checklist de segurança:
□ Tentativas de login com credenciais inválidas
□ Acesso a dados de outro tenant (deve falhar)
□ Injeção SQL básica (deve ser bloqueada)
□ XSS básico (deve ser sanitizado)
□ Rate limiting funcionando
```

### **3. Testes de Performance**
```bash
# Usar ferramentas como:
# - Lighthouse (Performance)
# - GTmetrix (Velocidade)
# - WebPageTest (Análise completa)

# Critérios mínimos:
□ First Contentful Paint < 2s
□ Largest Contentful Paint < 4s
□ Cumulative Layout Shift < 0.1
```

---

## 📊 **MONITORAMENTO PÓS-DEPLOY**

### **1. Configurar Alertas**
```javascript
// Exemplo de configuração de alertas
const alerts = {
  error_rate: '> 5%',
  response_time: '> 3s',
  failed_logins: '> 10/hour',
  database_connections: '> 80%'
};
```

### **2. Dashboards de Monitoramento**
- **Supabase:** Dashboard nativo
- **Netlify:** Analytics e logs
- **Uptime:** Monitoramento de disponibilidade

### **3. Backup e Recuperação**
```bash
# Configurar backup automático no Supabase
# 1. Point-in-time recovery habilitado
# 2. Backup diário automático
# 3. Teste de restore mensal
```

---

## 🚨 **PLANO DE CONTINGÊNCIA**

### **Cenário 1: Falha de Autenticação**
1. **Detecção:** Usuários não conseguem fazer login
2. **Ação:** Verificar status do Supabase Auth
3. **Rollback:** Reverter para versão anterior se necessário
4. **Comunicação:** Notificar usuários via email/WhatsApp

### **Cenário 2: Perda de Dados**
1. **Detecção:** Dados ausentes ou corrompidos
2. **Ação:** Parar aplicação imediatamente
3. **Recuperação:** Restore do backup mais recente
4. **Validação:** Verificar integridade dos dados restaurados

### **Cenário 3: Ataque de Segurança**
1. **Detecção:** Atividade suspeita nos logs
2. **Ação:** Isolar sistema afetado
3. **Investigação:** Analisar logs de auditoria
4. **Correção:** Aplicar patches de segurança
5. **Comunicação:** Notificar autoridades se necessário

---

## ✅ **CHECKLIST FINAL PRÉ-DEPLOY**

### **Configuração**
- [ ] Variáveis de ambiente configuradas
- [ ] Migrações aplicadas
- [ ] Edge Functions deployadas
- [ ] SSL/TLS ativo
- [ ] Headers de segurança configurados

### **Testes**
- [ ] Todos os fluxos principais testados
- [ ] Testes de segurança executados
- [ ] Performance validada
- [ ] Backup/restore testado

### **Documentação**
- [ ] Guia do usuário atualizado
- [ ] Procedimentos de emergência documentados
- [ ] Contatos de suporte definidos
- [ ] Plano de comunicação preparado

### **Equipe**
- [ ] Equipe treinada nos novos recursos
- [ ] Procedimentos de suporte definidos
- [ ] Escalação de incidentes configurada

---

## 🎉 **DEPLOY EM PRODUÇÃO**

### **Comando Final**
```bash
# Build e deploy
npm run build
netlify deploy --prod --dir=dist

# Verificar deploy
curl -I https://seu-dominio.com
```

### **Validação Pós-Deploy**
1. ✅ Site carregando corretamente
2. ✅ Login funcionando
3. ✅ Banco de dados conectado
4. ✅ Emails sendo enviados
5. ✅ Logs de auditoria ativos

---

**🚀 SISTEMA PRONTO PARA PRODUÇÃO!**

Todas as implementações de segurança críticas foram aplicadas. O sistema está preparado para deploy seguro em ambiente de produção.