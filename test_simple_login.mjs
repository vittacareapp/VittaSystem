// TESTAR LOGIN COM ADMIN RECÉM-CRIADO
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'http://127.0.0.1:54321';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testLogin() {
  console.log('🧪 TESTANDO LOGIN COM ADMIN RECÉM-CRIADO');
  console.log('=======================================');
  
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: 'admin@demo.local',
      password: 'demo123'
    });

    if (error) {
      console.log('❌ ERRO:', error.message);
      console.log('📊 Code:', error.status);
      return false;
    }

    if (data.user) {
      console.log('✅ LOGIN FUNCIONOU!');
      console.log('📧 Email:', data.user.email);
      console.log('🆔 ID:', data.user.id);
      console.log('🔒 Email confirmado:', data.user.email_confirmed_at ? 'Sim' : 'Não');
      
      await supabase.auth.signOut();
      return true;
    }

    return false;
  } catch (err) {
    console.log('❌ EXCEPTION:', err.message);
    return false;
  }
}

testLogin().then(success => {
  console.log(success ? '🎉 TESTE PASSOU!' : '💥 TESTE FALHOU!');
  process.exit(success ? 0 : 1);
});
