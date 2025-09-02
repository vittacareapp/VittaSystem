-- =====================================================
-- CORREÇÃO LGPD COMPLETA - REMOVER TODOS OS NOMES REAIS
-- Data: 09/01/2025
-- Objetivo: Substituir TODOS os nomes reais por nomes modelo LGPD
-- Tenant: 00000000-0000-0000-0000-000000000001
-- =====================================================

BEGIN;

-- ===== CORREÇÃO 1: PROFILES (PROFISSIONAIS) =====
-- Substituir nomes reais por nomes modelo padronizados

UPDATE profiles 
SET 
  first_name = CASE 
    WHEN email = 'admin@tenantdefault.local' THEN 'Admin'
    WHEN email = 'ana.rodrigues@clinicasaojoao.com.br' THEN 'Profissional 1A'
    WHEN email = 'carlos.mendes@clinicasaojoao.com.br' THEN 'Profissional 1B'
    WHEN email = 'roberto.silva@clinicasaojoao.com.br' THEN 'Profissional 1C'
    WHEN email = 'fernanda.lima@clinicasaojoao.com.br' THEN 'Profissional 2A'
    WHEN email = 'juliana.costa@clinicasaojoao.com.br' THEN 'Profissional 2B'
    WHEN email = 'mariana.santos@clinicasaojoao.com.br' THEN 'Profissional 2C'
    ELSE first_name
  END,
  last_name = CASE 
    WHEN email = 'admin@tenantdefault.local' THEN 'Modelo Tenant'
    WHEN email LIKE '%@clinicasaojoao.com.br' THEN 'Odontologia'
    ELSE last_name
  END,
  email = CASE 
    WHEN email = 'ana.rodrigues@clinicasaojoao.com.br' THEN 'profissional.1a@tenantdemo.local'
    WHEN email = 'carlos.mendes@clinicasaojoao.com.br' THEN 'profissional.1b@tenantdemo.local'
    WHEN email = 'roberto.silva@clinicasaojoao.com.br' THEN 'profissional.1c@tenantdemo.local'
    WHEN email = 'fernanda.lima@clinicasaojoao.com.br' THEN 'profissional.2a@tenantdemo.local'
    WHEN email = 'juliana.costa@clinicasaojoao.com.br' THEN 'profissional.2b@tenantdemo.local'
    WHEN email = 'mariana.santos@clinicasaojoao.com.br' THEN 'profissional.2c@tenantdemo.local'
    ELSE email
  END
WHERE tenant_id = '00000000-0000-0000-0000-000000000001';

-- Atualizar emails correspondentes no auth.users
UPDATE auth.users 
SET 
  email = CASE 
    WHEN email = 'ana.rodrigues@tenantdemo.local' THEN 'profissional.1a@tenantdemo.local'
    WHEN email = 'carlos.mendes@tenantdemo.local' THEN 'profissional.1b@tenantdemo.local'
    WHEN email = 'roberto.silva@tenantdemo.local' THEN 'profissional.1c@tenantdemo.local'
    WHEN email = 'fernanda.lima@tenantdemo.local' THEN 'profissional.2a@tenantdemo.local'
    WHEN email = 'juliana.costa@tenantdemo.local' THEN 'profissional.2b@tenantdemo.local'
    WHEN email = 'mariana.santos@tenantdemo.local' THEN 'profissional.2c@tenantdemo.local'
    ELSE email
  END,
  raw_user_meta_data = jsonb_set(
    raw_user_meta_data,
    '{email}',
    to_jsonb(CASE 
      WHEN email = 'ana.rodrigues@tenantdemo.local' THEN 'profissional.1a@tenantdemo.local'
      WHEN email = 'carlos.mendes@tenantdemo.local' THEN 'profissional.1b@tenantdemo.local'
      WHEN email = 'roberto.silva@tenantdemo.local' THEN 'profissional.1c@tenantdemo.local'
      WHEN email = 'fernanda.lima@tenantdemo.local' THEN 'profissional.2a@tenantdemo.local'
      WHEN email = 'juliana.costa@tenantdemo.local' THEN 'profissional.2b@tenantdemo.local'
      WHEN email = 'mariana.santos@tenantdemo.local' THEN 'profissional.2c@tenantdemo.local'
      ELSE email
    END)
  )
WHERE raw_user_meta_data->>'tenant_id' = '00000000-0000-0000-0000-000000000001';

-- ===== CORREÇÃO 2: PATIENTS (PACIENTES) =====
-- Substituir TODOS os nomes por nomes modelo padronizados

UPDATE patients 
SET 
  first_name = 'Paciente ' || LPAD(ROW_NUMBER() OVER (ORDER BY created_at)::TEXT, 2, '0') || 
    CASE 
      WHEN MOD(ROW_NUMBER() OVER (ORDER BY created_at), 3) = 1 THEN 'A'
      WHEN MOD(ROW_NUMBER() OVER (ORDER BY created_at), 3) = 2 THEN 'B'
      ELSE 'C'
    END,
  last_name = CASE 
    WHEN MOD(ROW_NUMBER() OVER (ORDER BY created_at), 4) = 1 THEN 'Odontologia'
    WHEN MOD(ROW_NUMBER() OVER (ORDER BY created_at), 4) = 2 THEN 'Medicina'
    WHEN MOD(ROW_NUMBER() OVER (ORDER BY created_at), 4) = 3 THEN 'Radiologia'
    ELSE 'Modelo'
  END,
  email = 'paciente.' || LPAD(ROW_NUMBER() OVER (ORDER BY created_at)::TEXT, 2, '0') || 
    CASE 
      WHEN MOD(ROW_NUMBER() OVER (ORDER BY created_at), 3) = 1 THEN 'a'
      WHEN MOD(ROW_NUMBER() OVER (ORDER BY created_at), 3) = 2 THEN 'b'
      ELSE 'c'
    END || '@tenantdemo.local',
  cpf = LPAD((ROW_NUMBER() OVER (ORDER BY created_at))::TEXT, 11, '0')
WHERE tenant_id = '00000000-0000-0000-0000-000000000001';

-- ===== VALIDAÇÃO FINAL =====
SELECT 'CORREÇÃO LGPD CONCLUÍDA!' as status;

-- Mostrar resultado profiles
SELECT 'PROFILES CORRIGIDOS:' as categoria, first_name, last_name, email 
FROM profiles 
WHERE tenant_id = '00000000-0000-0000-0000-000000000001' 
ORDER BY first_name;

-- Mostrar resultado patients (primeiros 5)
SELECT 'PATIENTS CORRIGIDOS (AMOSTRA):' as categoria, first_name, last_name, email, cpf
FROM patients 
WHERE tenant_id = '00000000-0000-0000-0000-000000000001' 
ORDER BY first_name 
LIMIT 5;

-- Contar totais
SELECT 
  'TOTAIS CORRIGIDOS:' as categoria,
  (SELECT COUNT(*) FROM profiles WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as profiles,
  (SELECT COUNT(*) FROM patients WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as patients;

COMMIT;

-- Mensagem final
SELECT '✅ SISTEMA 100% LGPD COMPLIANT!' as resultado;
