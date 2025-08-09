// TESTE AUTOMATIZADO DE LOGIN
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'http://127.0.0.1:54321';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testLogin() {
  console.log('🧪 TESTE AUTOMATIZADO DE LOGIN');
  console.log('================================');
  
  try {
    // Tentar login com admin
    const { data, error } = await supabase.auth.signInWithPassword({
      email: 'admin@tenantdefault.local',
      password: 'TenantModelo2025!'
    });

    if (error) {
      console.log('❌ ERRO NO LOGIN:', error.message);
      return false;
    }

    if (data.user) {
      console.log('✅ LOGIN SUCESSFUL!');
      console.log('📧 User Email:', data.user.email);
      console.log('🆔 User ID:', data.user.id);
      console.log('🏢 Tenant ID:', data.user.user_metadata?.tenant_id);
      
      // Fazer logout para limpar a sessão
      await supabase.auth.signOut();
      console.log('✅ LOGOUT SUCCESSFUL');
      return true;
    } else {
      console.log('❌ NO USER DATA RETURNED');
      return false;
    }
  } catch (err) {
    console.log('❌ EXCEPTION:', err.message);
    return false;
  }
}

testLogin().then(success => {
  process.exit(success ? 0 : 1);
});
