# 🚨 PLANO DE RECUPERAÇÃO ESPECIALISTA
## Após DB Reset Acidental - 06/01/2025

### FASE 1: DIAGNÓSTICO COMPLETO ✅
- [x] Analisado código fonte da aplicação
- [x] Mapeado configurações de conexão
- [x] Identificado políticas RLS necessárias
- [x] Verificado migrações disponíveis
- [x] Confirmado dados perdidos

### FASE 2: RECONSTRUÇÃO CONTROLADA
#### 2.1 APLICAR MIGRAÇÕES SEQUENCIAIS
```bash
# CRITICAL: Aplicar migrações em ordem cronológica
supabase db reset --local  # Já foi feito (problema)
supabase migration up --local  # Aplicar todas as 25 migrações
```

#### 2.2 VERIFICAR SCHEMA RESULTANTE
```bash
# Verificar se schema corresponde ao código
psql -c "\dt" # Listar tabelas
psql -c "SELECT tablename FROM pg_tables WHERE schemaname = 'public';"
```

#### 2.3 VERIFICAR RLS POLICIES
```bash
# Verificar políticas aplicadas
psql -c "SELECT schemaname, tablename, policyname FROM pg_policies;"
```

#### 2.4 APLICAR SEEDS DEMO LGPD
```bash
# Aplicar dados demo em ordem
psql -f supabase/seed/demo/20250109_SEED_FUNCIONAL_FINAL.sql
```

### FASE 3: VALIDAÇÃO APLICAÇÃO-BANCO
#### 3.1 TESTAR CONEXÃO
```bash
# Verificar se aplicação conecta
npm run dev
# Acessar http://localhost:5173
# Testar login: admin@demo.local / demo123
```

#### 3.2 TESTAR FUNCIONALIDADES CRÍTICAS
- [ ] Login/Autenticação
- [ ] Listagem de pacientes
- [ ] Listagem de profissionais
- [ ] Agendamentos
- [ ] Serviços TUSS
- [ ] Dashboard

### FASE 4: BACKUP FINAL
```bash
# Criar backup completo do estado restaurado
./scripts/daily_backup.sh
```

### RISCOS IDENTIFICADOS:
1. **Incompatibilidade** entre migrações e código atual
2. **Policies RLS** podem não funcionar corretamente
3. **Functions** podem estar desatualizadas
4. **Seeds** podem ter dados inconsistentes

### CONTINGÊNCIA:
Se falhar, usar backup mais antigo e recriar manualmente:
1. `backups/tesouro_pre_fluxos_20250906_020826/`
2. Aplicar correções pontuais
3. Validar funcionalidade por funcionalidade

### PRÓXIMOS PASSOS SEGUROS:
1. **NÃO FAZER** mais DB resets
2. **SEMPRE** backup antes de qualquer alteração
3. **TESTAR** localmente antes de aplicar
4. **DOCUMENTAR** cada alteração feita
