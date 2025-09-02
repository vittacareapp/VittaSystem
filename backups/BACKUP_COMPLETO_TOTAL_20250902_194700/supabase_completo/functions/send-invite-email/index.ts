import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface InviteEmailRequest {
  email: string;
  token: string;
  clinicName: string;
  inviteUrl: string;
  role: string;
  professionalType: string;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { email, token, clinicName, inviteUrl, role, professionalType }: InviteEmailRequest = await req.json()

    // Validar dados obrigatórios
    if (!email || !token || !clinicName || !inviteUrl) {
      return new Response(
        JSON.stringify({ error: 'Dados obrigatórios não fornecidos' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Configurar serviço de email (exemplo com Resend)
    const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY')
    
    if (!RESEND_API_KEY) {
      console.log('RESEND_API_KEY não configurada, simulando envio de email')
      
      // Simular envio bem-sucedido para desenvolvimento
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: 'Email simulado enviado com sucesso',
          details: {
            to: email,
            clinic: clinicName,
            invite_url: inviteUrl
          }
        }),
        { 
          status: 200, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Preparar conteúdo do email
    const emailSubject = `Convite para integrar a equipe da ${clinicName}`
    const emailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Convite - ${clinicName}</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #2563eb; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f8fafc; padding: 30px; border-radius: 0 0 8px 8px; }
          .button { display: inline-block; background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #64748b; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🏥 VittaCare</h1>
            <p>Sistema de Gestão para Clínicas</p>
          </div>
          <div class="content">
            <h2>Você foi convidado!</h2>
            <p>Olá!</p>
            <p>Você foi convidado para integrar a equipe da <strong>${clinicName}</strong> como <strong>${getProfessionalTypeText(professionalType)}</strong>.</p>
            
            <p><strong>Suas permissões:</strong> ${getRoleText(role)}</p>
            
            <p>Para aceitar o convite e configurar sua conta, clique no botão abaixo:</p>
            
            <div style="text-align: center;">
              <a href="${inviteUrl}" class="button">Aceitar Convite</a>
            </div>
            
            <p><strong>⚠️ Importante:</strong></p>
            <ul>
              <li>Este convite expira em 7 dias</li>
              <li>Você precisará criar uma senha segura</li>
              <li>Tenha em mãos seus dados profissionais (CRO, CRM, etc.)</li>
              <li>Prepare seus dados bancários para recebimento de comissões</li>
            </ul>
            
            <p>Se você não solicitou este convite, pode ignorar este email com segurança.</p>
          </div>
          <div class="footer">
            <p>© 2025 VittaCare - Sistema de Gestão para Clínicas</p>
            <p>Este é um email automático, não responda.</p>
          </div>
        </div>
      </body>
      </html>
    `

    // Enviar email via Resend
    const emailResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'VittaCare <noreply@vittacare.com.br>',
        to: [email],
        subject: emailSubject,
        html: emailHtml,
        tags: [
          { name: 'category', value: 'invite' },
          { name: 'clinic', value: clinicName }
        ]
      }),
    })

    if (!emailResponse.ok) {
      const errorData = await emailResponse.text()
      throw new Error(`Erro ao enviar email: ${errorData}`)
    }

    const emailResult = await emailResponse.json()

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Email de convite enviado com sucesso',
        email_id: emailResult.id 
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )

  } catch (error) {
    console.error('Erro na Edge Function send-invite-email:', error)
    
    return new Response(
      JSON.stringify({ 
        error: 'Erro interno do servidor',
        details: error.message 
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})

function getProfessionalTypeText(type: string): string {
  const typeMap: { [key: string]: string } = {
    dentist: 'Dentista',
    doctor: 'Médico',
    physiotherapist: 'Fisioterapeuta',
    speech_therapist: 'Fonoaudiólogo',
    radiologist: 'Radiologista',
    massage_therapist: 'Massoterapeuta'
  }
  return typeMap[type] || type
}

function getRoleText(role: string): string {
  const roleMap: { [key: string]: string } = {
    admin: 'Administrador',
    professional: 'Profissional',
    assistant: 'Assistente'
  }
  return roleMap[role] || role
}