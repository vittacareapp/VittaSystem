# 🚀 CONFIGURAÇÃO PARA PRODUÇÃO

## 📋 **PASSOS OBRIGATÓRIOS**

### **1. Configurar Supabase**

#### Aplicar Migração de Correção:
```sql
-- Execute no SQL Editor do Supabase:
-- Copie e cole o conteúdo de: supabase/migrations/fix_database_functions.sql
```

#### Configurar Variáveis de Ambiente:
```env
# .env (criar na raiz do projeto)
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua_chave_anonima_aqui
RESEND_API_KEY=sua_chave_resend_aqui
VITE_APP_NAME=VittaCare
VITE_APP_VERSION=1.0.0
NODE_ENV=production
```

### **2. Deploy da Edge Function**

```bash
# Instalar CLI do Supabase
npm install -g supabase

# Fazer login
supabase login

# Conectar ao projeto
supabase link --project-ref SEU_PROJECT_REF

# Deploy da função de email
supabase functions deploy send-invite-email

# Configurar variável de ambiente da função
# No painel Supabase → Edge Functions → send-invite-email → Settings
# Adicionar: RESEND_API_KEY=sua_chave_aqui
```

### **3. Testar Funcionalidades**

#### Teste de Login:
- ✅ Login com credenciais demo: `admin@demo.com` / `demo123`
- ✅ Verificar se todos os módulos carregam

#### Teste de Cadastros:
- ✅ Criar novo paciente
- ✅ Criar novo profissional  
- ✅ Criar novo agendamento
- ✅ Testar odontograma

#### Teste de Convites:
- ✅ Enviar convite para novo usuário
- ✅ Verificar se email é enviado
- ✅ Testar aceitação do convite

### **4. Verificações de Segurança**

#### RLS (Row Level Security):
```sql
-- Verificar se RLS está ativo em todas as tabelas:
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
AND rowsecurity = false;

-- Resultado deve estar vazio (todas as tabelas com RLS)
```

#### Políticas de Acesso:
```sql
-- Verificar políticas aplicadas:
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual
FROM pg_policies 
WHERE schemaname = 'public'
ORDER BY tablename, policyname;
```

### **5. Deploy da Aplicação**

#### Build de Produção:
```bash
# Instalar dependências
npm install

# Build otimizado
npm run build

# Verificar build
ls -la dist/
```

#### Deploy no Netlify:
```bash
# Via CLI
npm install -g netlify-cli
netlify login
netlify deploy --prod --dir=dist

# Configurar variáveis de ambiente no painel Netlify:
# Site Settings → Environment Variables
```

## ✅ **CHECKLIST FINAL**

### Antes do Deploy:
- [ ] Migração SQL aplicada no Supabase
- [ ] Edge Function deployada e testada
- [ ] Variáveis de ambiente configuradas
- [ ] Teste de login funcionando
- [ ] Teste de cadastros funcionando
- [ ] RLS verificado e ativo
- [ ] Build de produção gerado

### Após o Deploy:
- [ ] Site carregando corretamente
- [ ] Login funcionando em produção
- [ ] Banco de dados conectado
- [ ] Emails sendo enviados
- [ ] Todos os módulos acessíveis

## 🚨 **PROBLEMAS COMUNS E SOLUÇÕES**

### Erro: "relation does not exist"
**Solução:** Execute a migração `fix_database_functions.sql`

### Erro: "permission denied for table"
**Solução:** Verifique se as políticas RLS foram aplicadas

### Erro: "function does not exist"
**Solução:** Execute a migração que cria as funções necessárias

### Emails não enviados
**Solução:** Configure `RESEND_API_KEY` na Edge Function

## 📞 **SUPORTE**

Em caso de problemas:
1. Verificar logs do Supabase
2. Verificar logs do Netlify
3. Testar em modo local primeiro
4. Consultar documentação do Supabase

**Sistema pronto para produção após seguir estes passos!** 🎉