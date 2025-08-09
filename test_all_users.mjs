// TESTAR LOGIN COM TODOS OS USUÁRIOS
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'http://127.0.0.1:54321';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

const users = [
  { email: 'admin@tenantdefault.local', password: 'TenantModelo2025!' },
  { email: 'profissional01@tenantdemo.local', password: 'Profissional1A2025!' },
  { email: 'profissional02@tenantdemo.local', password: 'Profissional1B2025!' },
  { email: 'clinica@tenantdemo.local', password: 'clinica123' },
  { email: 'financeiro@tenantdemo.local', password: 'financeiro123' },
  { email: 'gestao@tenantdemo.local', password: 'gestao123' }
];

async function testAllUsers() {
  console.log('🧪 TESTANDO LOGIN COM TODOS OS USUÁRIOS');
  console.log('=======================================');
  
  for (const user of users) {
    console.log(`\n🔄 Testando: ${user.email}`);
    
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: user.password
      });

      if (error) {
        console.log(`❌ FALHOU: ${error.message}`);
      } else if (data.user) {
        console.log(`✅ SUCESSO: ${data.user.email}`);
        console.log(`   ID: ${data.user.id}`);
        console.log(`   Tenant: ${data.user.user_metadata?.tenant_id || 'N/A'}`);
        
        // Fazer logout
        await supabase.auth.signOut();
      } else {
        console.log(`❌ No user data returned`);
      }
    } catch (err) {
      console.log(`❌ EXCEPTION: ${err.message}`);
    }
    
    // Pausa pequena entre testes
    await new Promise(resolve => setTimeout(resolve, 500));
  }
}

testAllUsers();
