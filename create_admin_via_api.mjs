// CRIAR ADMIN VIA SUPABASE ADMIN API
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'http://127.0.0.1:54321';
const serviceRoleKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU';

// Cliente com service role (admin)
const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey);

async function createAdminUser() {
  console.log('🔧 CRIANDO ADMIN VIA SUPABASE ADMIN API');
  console.log('=====================================');

  try {
    // 1. Primeiro, deletar se existir
    console.log('🗑️  Removendo admin existente...');
    const { error: deleteError } = await supabaseAdmin.auth.admin.deleteUser(
      '22222222-2222-2222-2222-222222222222'
    );
    
    if (deleteError && deleteError.status !== 404) {
      console.log('⚠️  Erro ao deletar:', deleteError.message);
    } else {
      console.log('✅ Admin removido ou não existia');
    }

    // 2. Criar novo admin
    console.log('➕ Criando novo admin...');
    const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email: 'admin@tenantdefault.local',
      password: 'TenantModelo2025!',
      email_confirm: true,
      user_metadata: {
        tenant_id: '00000000-0000-0000-0000-000000000001',
        name: 'Admin Modelo Tenant'
      }
    });

    if (createError) {
      console.log('❌ ERRO AO CRIAR ADMIN:', createError.message);
      return false;
    }

    if (newUser.user) {
      console.log('✅ ADMIN CRIADO COM SUCESSO!');
      console.log('📧 Email:', newUser.user.email);
      console.log('🆔 ID:', newUser.user.id);
      console.log('🏢 Tenant ID:', newUser.user.user_metadata?.tenant_id);
      return true;
    }

    return false;
  } catch (err) {
    console.log('❌ EXCEPTION:', err.message);
    return false;
  }
}

// 3. Testar login após criação
async function testNewLogin() {
  console.log('\n🧪 TESTANDO LOGIN COM NOVO ADMIN...');
  
  const supabaseClient = createClient(supabaseUrl, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0');
  
  const { data, error } = await supabaseClient.auth.signInWithPassword({
    email: 'admin@tenantdefault.local',
    password: 'TenantModelo2025!'
  });

  if (error) {
    console.log('❌ LOGIN FALHOU:', error.message);
    return false;
  }

  if (data.user) {
    console.log('✅ LOGIN FUNCIONOU!');
    await supabaseClient.auth.signOut();
    return true;
  }

  return false;
}

async function main() {
  const created = await createAdminUser();
  if (created) {
    const loginWorked = await testNewLogin();
    process.exit(loginWorked ? 0 : 1);
  } else {
    process.exit(1);
  }
}

main();
