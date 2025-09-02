// =====================================================
// EDGE FUNCTION: PROVISION NEW TENANT
// Data: 09/01/2025
// Objetivo: Replicar tenant modelo para novos tenants
// =====================================================

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface ProvisionRequest {
  tenantId: string;
  companyName: string;
  cnpj: string;
  adminEmail: string;
  adminPassword: string;
  adminFirstName: string;
  adminLastName: string;
}

serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseKey)

    const { tenantId, companyName, cnpj, adminEmail, adminPassword, adminFirstName, adminLastName }: ProvisionRequest = await req.json()

    console.log(`🚀 Iniciando provisioning tenant: ${tenantId}`)

    // 1. CRIAR TENANT
    const { data: tenant, error: tenantError } = await supabase
      .from('tenants')
      .insert([{
        id: tenantId,
        name: companyName,
        cnpj: cnpj,
        active: true,
        created_at: new Date().toISOString()
      }])
      .select()
      .single()

    if (tenantError) {
      console.error('❌ Erro ao criar tenant:', tenantError)
      throw tenantError
    }

    console.log(`✅ Tenant criado: ${tenant.name}`)

    // 2. REPLICAR DADOS DO TENANT MODELO
    const MODELO_TENANT_ID = '11111111-1111-1111-1111-111111111111'

    // 2.1 Replicar Chart of Accounts
    const { data: chartAccounts, error: chartError } = await supabase
      .from('chart_of_accounts')
      .select('*')
      .eq('tenant_id', MODELO_TENANT_ID)

    if (chartAccounts && chartAccounts.length > 0) {
      const newChartAccounts = chartAccounts.map(account => ({
        ...account,
        id: crypto.randomUUID(),
        tenant_id: tenantId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }))

      const { error: insertChartError } = await supabase
        .from('chart_of_accounts')
        .insert(newChartAccounts)

      if (insertChartError) {
        console.error('❌ Erro ao replicar plano de contas:', insertChartError)
        throw insertChartError
      }

      console.log(`✅ Plano de contas replicado: ${newChartAccounts.length} contas`)
    }

    // 2.2 Replicar Services
    const { data: services, error: servicesError } = await supabase
      .from('services')
      .select('*')
      .eq('tenant_id', MODELO_TENANT_ID)
      .eq('is_official', true) // Apenas serviços oficiais TUSS

    if (services && services.length > 0) {
      const newServices = services.map(service => ({
        ...service,
        id: crypto.randomUUID(),
        tenant_id: tenantId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }))

      const { error: insertServicesError } = await supabase
        .from('services')
        .insert(newServices)

      if (insertServicesError) {
        console.error('❌ Erro ao replicar serviços:', insertServicesError)
        throw insertServicesError
      }

      console.log(`✅ Serviços TUSS replicados: ${newServices.length} serviços`)
    }

    // 2.3 Replicar Contract Templates
    const { data: templates, error: templatesError } = await supabase
      .from('contract_templates')
      .select('*')
      .eq('tenant_id', MODELO_TENANT_ID)

    if (templates && templates.length > 0) {
      const newTemplates = templates.map(template => ({
        ...template,
        id: crypto.randomUUID(),
        tenant_id: tenantId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }))

      const { error: insertTemplatesError } = await supabase
        .from('contract_templates')
        .insert(newTemplates)

      if (insertTemplatesError) {
        console.error('❌ Erro ao replicar templates de contrato:', insertTemplatesError)
        throw insertTemplatesError
      }

      console.log(`✅ Templates de contrato replicados: ${newTemplates.length} templates`)
    }

    // 3. CRIAR USUÁRIO ADMIN
    const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
      email: adminEmail,
      password: adminPassword,
      email_confirm: true,
      user_metadata: {
        tenant_id: tenantId,
        first_name: adminFirstName,
        last_name: adminLastName,
        role: 'admin'
      }
    })

    if (authError) {
      console.error('❌ Erro ao criar usuário admin:', authError)
      throw authError
    }

    console.log(`✅ Usuário admin criado: ${adminEmail}`)

    // 4. CRIAR PROFILE ADMIN
    const { error: profileError } = await supabase
      .from('profiles')
      .insert([{
        id: authUser.user.id,
        tenant_id: tenantId,
        first_name: adminFirstName,
        last_name: adminLastName,
        email: adminEmail,
        role: 'admin',
        status: 'active',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }])

    if (profileError) {
      console.error('❌ Erro ao criar profile admin:', profileError)
      throw profileError
    }

    console.log(`✅ Profile admin criado`)

    // 5. LOG DE AUDITORIA
    await supabase
      .from('audit_logs')
      .insert([{
        tenant_id: tenantId,
        user_id: authUser.user.id,
        action: 'TENANT_PROVISIONED',
        table_name: 'tenants',
        record_id: tenantId,
        old_values: {},
        new_values: {
          tenant_id: tenantId,
          company_name: companyName,
          cnpj: cnpj,
          admin_email: adminEmail,
          chart_accounts_count: chartAccounts?.length || 0,
          services_count: services?.length || 0,
          templates_count: templates?.length || 0
        },
        created_at: new Date().toISOString()
      }])

    console.log(`🎉 Tenant ${companyName} provisionado com sucesso!`)

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Tenant provisionado com sucesso',
        data: {
          tenantId: tenantId,
          companyName: companyName,
          adminUserId: authUser.user.id,
          replicatedData: {
            chartAccounts: chartAccounts?.length || 0,
            services: services?.length || 0,
            templates: templates?.length || 0
          }
        }
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      },
    )

  } catch (error) {
    console.error('💥 Erro no provisioning:', error)

    return new Response(
      JSON.stringify({
        success: false,
        error: error.message || 'Erro interno no provisioning'
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      },
    )
  }
})
