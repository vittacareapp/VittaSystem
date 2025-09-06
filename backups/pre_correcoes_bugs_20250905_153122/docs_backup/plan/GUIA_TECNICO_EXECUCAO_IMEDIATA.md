# GUIA TÉCNICO - EXECUÇÃO IMEDIATA

**Data:** 08/01/2025  
**Objetivo:** Finalizar integração Supabase em 60 minutos  
**Status:** PRONTO PARA EXECUÇÃO

---

## ⚡ **COMANDOS IMEDIATOS (copie e cole)**

### **1. VERIFICAR AMBIENTE (2 min)**
```bash
cd /Users/edersonraminelli/Applications/VittaSystem
supabase status
git branch
git status
```

**Resultado Esperado:**
- Supabase: `supabase local development setup is running`
- Branch: `feature/tenant-demo-complete`
- Status: arquivos modificados visíveis

### **2. APLICAR MIGRATIONS COMPLETAS (5 min)**
```bash
# Reset banco com todos os seeds
supabase db reset

# Aguardar conclusão (pode demorar 2-3 min)
echo "Aguardando migrations..."
```

**Resultado Esperado:**
```
Resetting the local database...
Applying migration 20250101000000_bootstrap_updated_at_function.sql...
Applying migration 20250804120621_late_sea.sql...
...
Seeding data supabase/seed/demo/20250807_seed_demo.sql...
Seeding data supabase/seed/demo/20250808_complete_tuss_services.sql...
Seeding data supabase/seed/demo/20250808_robust_demo_data.sql...
Finished supabase db reset.
```

### **3. VALIDAR DADOS CARREGADOS (3 min)**
```bash
# Verificar 180 serviços TUSS
psql postgresql://postgres:postgres@127.0.0.1:54322/postgres -c "
SELECT 
  specialty_category, 
  COUNT(*) as total_services 
FROM services 
WHERE tenant_id = '11111111-1111-1111-1111-111111111111' 
GROUP BY specialty_category 
ORDER BY total_services DESC;"

# Verificar profissionais
psql postgresql://postgres:postgres@127.0.0.1:54322/postgres -c "
SELECT specialty, COUNT(*) FROM profiles 
WHERE tenant_id = '11111111-1111-1111-1111-111111111111' 
AND role = 'professional' 
GROUP BY specialty;"

# Verificar pacientes
psql postgresql://postgres:postgres@127.0.0.1:54322/postgres -c "
SELECT COUNT(*) as total_patients FROM patients 
WHERE tenant_id = '11111111-1111-1111-1111-111111111111';"
```

**Resultado Esperado:**
```
specialty_category | total_services
odontologia       |             50
medicina          |             40
fisioterapia      |             30
fonoaudiologia    |             30
radiologia        |             30

specialty     | count
odontologia   |     3
medicina      |     3
fisioterapia  |     3
fonoaudiologia|     3
radiologia    |     3

total_patients
20
```

---

## 🔧 **CORREÇÕES BACKEND CRÍTICAS**

### **4. CORRIGIR CLINICAL SERVICE (20 min)**

**Arquivo:** `src/services/clinicalService.ts`

```typescript
// CORREÇÃO 1: getAppointments() - LINHA ~45
// ANTES:
.select('*, dentist:profiles(*)')

// DEPOIS:
.select('*, professional:profiles(*)')

// CORREÇÃO 2: getProfessionals() - LINHA ~67
// ANTES:
.from('professionals')

// DEPOIS:  
.from('profiles').eq('role', 'professional')

// CORREÇÃO 3: createProfessional() - LINHA ~89
// ANTES:
.insert(professional).into('professionals')

// DEPOIS:
.insert({...professional, role: 'professional'}).into('profiles')

// CORREÇÃO 4: updateProfessional() - LINHA ~103
// ANTES:
.from('professionals').update(professional)

// DEPOIS:
.from('profiles').update(professional)

// CORREÇÃO 5: deleteProfessional() - LINHA ~117
// ANTES:
.from('professionals').update({ status: 'inactive' })

// DEPOIS:
.from('profiles').update({ status: 'inactive' })

// CORREÇÃO 6: getQuotes() - LINHA ~156
// ANTES:
.select('*, customer:customers(*)')

// DEPOIS:
.select('*, patient:patients(*)')

// CORREÇÃO 7: getSales() - LINHA ~178
// ANTES:
.select('*, customer:customers(*)')

// DEPOIS:
.select('*, patient:patients(*)')

// CORREÇÃO 8: getPatientContracts() - LINHA ~200
// ANTES:
.eq('customer_id', customerId)

// DEPOIS:
.eq('patient_id', patientId)

// CORREÇÃO 9: getCustomers() → getPatients() - LINHA ~222
// ANTES:
.from('customers').select('*').order('first_name')

// DEPOIS:
.from('patients').select('*').order('first_name')

// CORREÇÃO 10: getFinancialEntries() - LINHA ~244
// ANTES:
.select('*, customer:customers(*)')

// DEPOIS:
.select('*, patient:patients(*)')
```

### **5. CONFIGURAR AMBIENTE SUPABASE (5 min)**
```bash
# Verificar .env.local
cat .env.local

# Se não existir ou estiver incorreto, criar:
echo "VITE_SUPABASE_URL=http://127.0.0.1:54321
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0" > .env.local

# Remover VITE_FORCE_MOCK se existir
grep -v "VITE_FORCE_MOCK" .env.local > .env.local.tmp && mv .env.local.tmp .env.local
```

### **6. RESTART E TESTE (10 min)**
```bash
# Parar servidor atual
pkill -f "vite"

# Restart com novas configurações
npm run dev &

# Aguardar 5 segundos
sleep 5

# Testar se aplicação responde
curl -s http://localhost:5173 | head -5
```

---

## ✅ **VALIDAÇÃO FINAL**

### **7. TESTE COMPLETO NO BROWSER (15 min)**

**Abrir:** http://localhost:5173

**Checklist:**
- [ ] **Login** funcionando (admin@demo.com / demo123)
- [ ] **Dashboard** carregando sem "Carregando..." permanente
- [ ] **Console** sem erros 404/500 críticos
- [ ] **Pacientes** listando dados reais (20 registros)
- [ ] **Profissionais** mostrando 15 profissionais por especialidade
- [ ] **Serviços** exibindo 180 serviços TUSS
- [ ] **Agenda** com agendamentos reais
- [ ] **Indicador DEMO** correto ou ausente

### **8. TESTE ESPECÍFICO DE APIS**

**No Console do Browser (F12):**
```javascript
// Testar API de profissionais
fetch('/api/professionals').then(r => r.json()).then(console.log)

// Testar API de pacientes  
fetch('/api/patients').then(r => r.json()).then(console.log)

// Testar API de serviços
fetch('/api/services').then(r => r.json()).then(console.log)
```

**Resultado Esperado:**
- Dados reais retornados (não arrays vazios)
- Status 200 OK
- Sem erros no console

---

## 🚨 **TROUBLESHOOTING RÁPIDO**

### **Problema: Migration falha**
```bash
# Verificar logs detalhados
supabase db reset --debug

# Se persistir, verificar arquivo específico:
psql postgresql://postgres:postgres@127.0.0.1:54322/postgres -f supabase/migrations/[arquivo-problema].sql
```

### **Problema: Frontend não conecta**
```bash
# Verificar variáveis de ambiente
echo $VITE_SUPABASE_URL
cat .env.local

# Limpar cache Vite
rm -rf node_modules/.vite
npm run dev
```

### **Problema: Dados não aparecem**
```bash
# Verificar se tenant existe
psql postgresql://postgres:postgres@127.0.0.1:54322/postgres -c "SELECT * FROM tenants;"

# Verificar RLS policies
psql postgresql://postgres:postgres@127.0.0.1:54322/postgres -c "\d+ patients"
```

### **Problema: Erros 500 nas APIs**
1. Verificar logs do Supabase: http://127.0.0.1:54323
2. Verificar console do browser (F12)
3. Testar query diretamente no Studio

---

## 📊 **MÉTRICAS DE SUCESSO**

### **Banco de Dados**
```sql
-- Deve retornar 180
SELECT COUNT(*) FROM services WHERE tenant_id = '11111111-1111-1111-1111-111111111111';

-- Deve retornar 15  
SELECT COUNT(*) FROM profiles WHERE tenant_id = '11111111-1111-1111-1111-111111111111' AND role = 'professional';

-- Deve retornar 20
SELECT COUNT(*) FROM patients WHERE tenant_id = '11111111-1111-1111-1111-111111111111';

-- Deve retornar 30
SELECT COUNT(*) FROM appointments WHERE tenant_id = '11111111-1111-1111-1111-111111111111';
```

### **Frontend**
- **Performance:** < 2s para carregar dashboard
- **Console:** Máximo 3 warnings, zero errors críticos
- **Funcionalidade:** Todas telas navegáveis
- **Dados:** Informações reais em todas as seções

---

## 🎯 **FINALIZAÇÃO**

### **9. COMMIT FINAL (5 min)**
```bash
git add .
git commit -m "feat: Finalizar integração Supabase com 180 serviços TUSS

- ✅ Migrations aplicadas com sucesso
- ✅ Seeds carregados: 180 serviços, 15 profissionais, 20 pacientes  
- ✅ Backend services corrigidos (professionals → profiles)
- ✅ Frontend conectado ao Supabase local
- ✅ Multi-tenancy ativo com RLS
- ✅ Modo mock eliminado

Closes: Integração completa mock → Supabase"

# Push para backup
git push origin feature/tenant-demo-complete
```

### **10. DOCUMENTAR SUCESSO**
```bash
echo "# INTEGRAÇÃO SUPABASE CONCLUÍDA

Data: $(date)
Serviços TUSS: 180
Profissionais: 15  
Pacientes: 20
Status: ✅ SUCESSO TOTAL

Sistema 100% funcional com dados reais!" > docs/INTEGRACAO_SUPABASE_CONCLUIDA.md
```

---

**🚀 RESULTADO FINAL ESPERADO:**

- ✅ **Sistema 100% funcional** com dados reais
- ✅ **180 serviços TUSS** multidisciplinares ativos
- ✅ **Multi-tenancy** funcionando com RLS  
- ✅ **Performance mantida** (< 2s carregamento)
- ✅ **Zero dependência** de dados mock
- ✅ **Pronto para demonstrações** enterprise

**⏱️ TEMPO TOTAL: 60 minutos**  
**🎯 PRIORIDADE: CRÍTICA - EXECUTAR IMEDIATAMENTE**
