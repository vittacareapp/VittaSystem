import { supabase } from '@/lib/supabase';
import { logger } from '@/lib/logger';
import CryptoJS from 'crypto-js';

interface NotificationRequest {
  recipient_type: 'user' | 'patient' | 'supplier' | 'external';
  recipient_id?: string;
  recipient_email?: string;
  recipient_phone?: string;
  recipient_name: string;
  notification_type: 'email' | 'sms' | 'whatsapp' | 'push' | 'internal';
  subject: string;
  message: string;
  template_name?: string;
  template_variables?: Record<string, string>;
  priority?: 1 | 2 | 3 | 4 | 5;
  scheduled_for?: string;
  source_type?: string;
  source_reference_id?: string;
}

interface NotificationTemplate {
  template_name: string;
  template_type: string;
  subject_template: string;
  message_template: string;
  available_variables: string[];
}

interface IntegrationConfig {
  integration_type: string;
  api_credentials: any;
  api_settings: any;
  active: boolean;
  monthly_limit: number;
  current_usage: number;
}

/**
 * Sprint 6: Notification Service - Multi-Canal Enterprise
 * WhatsApp Business + SMS + Email + Push notifications
 * Templates personalizáveis + tracking completo
 * Integra com patients, profiles existentes
 */
export class NotificationService {
  private tenantId: string;
  
  constructor(tenantId: string) {
    this.tenantId = tenantId;
  }
  
  /**
   * Envia notificação multi-canal
   */
  async sendNotification(request: NotificationRequest): Promise<string> {
    try {
      // 1. Validar dados obrigatórios
      this.validateNotificationRequest(request);
      
      // 2. Buscar template se especificado
      let finalSubject = request.subject;
      let finalMessage = request.message;
      
      if (request.template_name) {
        const template = await this.getTemplate(request.template_name, request.notification_type);
        if (template) {
          finalSubject = this.processTemplate(template.subject_template, request.template_variables || {});
          finalMessage = this.processTemplate(template.message_template, request.template_variables || {});
        }
      }
      
      // 3. Criar registro de notificação
      const { data: notification, error } = await supabase
        .from('notifications')
        .insert({
          tenant_id: this.tenantId,
          recipient_type: request.recipient_type,
          recipient_id: request.recipient_id,
          recipient_email: request.recipient_email,
          recipient_phone: request.recipient_phone,
          recipient_name: request.recipient_name,
          notification_type: request.notification_type,
          subject: finalSubject,
          message: finalMessage,
          template_used: request.template_name,
          priority: request.priority || 1,
          scheduled_for: request.scheduled_for,
          source_type: request.source_type,
          source_reference_id: request.source_reference_id,
          status: request.scheduled_for ? 'pending' : 'pending'
        })
        .select()
        .single();
        
      if (error || !notification) {
        throw new Error(`Erro ao criar notificação: ${error?.message}`);
      }
      
      // 4. Enviar imediatamente se não agendado
      if (!request.scheduled_for) {
        await this.processNotification(notification.id);
      }
      
      logger.info('Notification created successfully', {
        tenantId: this.tenantId,
        notificationId: notification.id,
        type: request.notification_type,
        recipient: request.recipient_name
      });
      
      return notification.id;
      
    } catch (error) {
      logger.error('Error sending notification', error as Error, {
        tenantId: this.tenantId,
        request
      });
      throw error;
    }
  }
  
  /**
   * Processa notificação específica (envio real)
   */
  private async processNotification(notificationId: string): Promise<void> {
    try {
      const { data: notification } = await supabase
        .from('notifications')
        .select('*')
        .eq('id', notificationId)
        .eq('tenant_id', this.tenantId)
        .single();
        
      if (!notification) return;
      
      let success = false;
      let error_message = '';
      
      switch (notification.notification_type) {
        case 'whatsapp':
          success = await this.sendWhatsApp(notification);
          break;
        case 'sms':
          success = await this.sendSMS(notification);
          break;
        case 'email':
          success = await this.sendEmail(notification);
          break;
        case 'push':
          success = await this.sendPushNotification(notification);
          break;
        case 'internal':
          success = await this.sendInternalNotification(notification);
          break;
        default:
          error_message = 'Tipo de notificação não suportado';
      }
      
      // Atualizar status
      await supabase
        .from('notifications')
        .update({
          status: success ? 'sent' : 'failed',
          sent_at: success ? new Date().toISOString() : null,
          failed_at: success ? null : new Date().toISOString(),
          failure_reason: success ? null : error_message
        })
        .eq('id', notificationId);
        
    } catch (error) {
      logger.error('Error processing notification', error as Error);
    }
  }
  
  /**
   * Envio WhatsApp Business (mock para desenvolvimento)
   */
  private async sendWhatsApp(notification: any): Promise<boolean> {
    try {
      // Mock implementation - em produção integrar com WhatsApp Business API
      logger.info('WhatsApp notification mock sent', {
        recipient: notification.recipient_phone,
        message: notification.message.substring(0, 50) + '...'
      });
      
      // Simular delay de envio
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      return true;
    } catch (error) {
      logger.error('Error sending WhatsApp', error as Error);
      return false;
    }
  }
  
  /**
   * Envio SMS (mock para desenvolvimento)
   */
  private async sendSMS(notification: any): Promise<boolean> {
    try {
      // Mock implementation - em produção integrar com Twilio/Zenvia
      logger.info('SMS notification mock sent', {
        recipient: notification.recipient_phone,
        message: notification.message.substring(0, 50) + '...'
      });
      
      return true;
    } catch (error) {
      logger.error('Error sending SMS', error as Error);
      return false;
    }
  }
  
  /**
   * Envio Email (mock para desenvolvimento)
   */
  private async sendEmail(notification: any): Promise<boolean> {
    try {
      // Mock implementation - em produção integrar com SendGrid/SES
      logger.info('Email notification mock sent', {
        recipient: notification.recipient_email,
        subject: notification.subject
      });
      
      return true;
    } catch (error) {
      logger.error('Error sending Email', error as Error);
      return false;
    }
  }
  
  /**
   * Envio Push Notification (mock para desenvolvimento)
   */
  private async sendPushNotification(notification: any): Promise<boolean> {
    try {
      // Mock implementation - em produção integrar com Firebase/OneSignal
      logger.info('Push notification mock sent', {
        recipient: notification.recipient_name,
        title: notification.subject
      });
      
      return true;
    } catch (error) {
      logger.error('Error sending Push notification', error as Error);
      return false;
    }
  }
  
  /**
   * Envio Notificação Interna (usa internal_notifications existente)
   */
  private async sendInternalNotification(notification: any): Promise<boolean> {
    try {
      if (!notification.recipient_id) return false;
      
      await supabase
        .from('internal_notifications')
        .insert({
          tenant_id: this.tenantId,
          user_id: notification.recipient_id,
          title: notification.subject,
          message: notification.message,
          type: 'info',
          priority: notification.priority === 5 ? 'high' : 'normal',
          read: false
        });
        
      return true;
    } catch (error) {
      logger.error('Error sending internal notification', error as Error);
      return false;
    }
  }
  
  /**
   * Processa template com variáveis
   */
  private processTemplate(template: string, variables: Record<string, string>): string {
    let processed = template;
    
    for (const [key, value] of Object.entries(variables)) {
      const regex = new RegExp(`{{${key}}}`, 'g');
      processed = processed.replace(regex, value);
    }
    
    return processed;
  }
  
  /**
   * Busca template de notificação
   */
  private async getTemplate(templateName: string, templateType: string): Promise<NotificationTemplate | null> {
    const { data: template } = await supabase
      .from('notification_templates')
      .select('*')
      .eq('tenant_id', this.tenantId)
      .eq('template_name', templateName)
      .eq('template_type', templateType)
      .eq('active', true)
      .single();
      
    return template;
  }
  
  /**
   * Valida request de notificação
   */
  private validateNotificationRequest(request: NotificationRequest): void {
    if (!request.recipient_name) {
      throw new Error('Nome do destinatário é obrigatório');
    }
    
    if (request.notification_type === 'email' && !request.recipient_email) {
      throw new Error('Email é obrigatório para notificações por email');
    }
    
    if (['sms', 'whatsapp'].includes(request.notification_type) && !request.recipient_phone) {
      throw new Error('Telefone é obrigatório para SMS/WhatsApp');
    }
    
    if (!request.message) {
      throw new Error('Mensagem é obrigatória');
    }
  }
  
  /**
   * Envia lembrete de consulta automático
   * Integra com appointments existente
   */
  async sendAppointmentReminder(appointmentId: string, hoursAhead: number = 24): Promise<string> {
    try {
      // Buscar dados da consulta (usa appointments existente)
      const { data: appointment } = await supabase
        .from('appointments')
        .select(`
          *,
          patients (first_name, last_name, phone, email),
          profiles (first_name, last_name, professional_type)
        `)
        .eq('id', appointmentId)
        .eq('tenant_id', this.tenantId)
        .single();
        
      if (!appointment) {
        throw new Error('Consulta não encontrada');
      }
      
      const patient = appointment.patients;
      const professional = appointment.profiles;
      
      if (!patient) {
        throw new Error('Dados do paciente não encontrados');
      }
      
      // Enviar WhatsApp se telefone disponível
      if (patient.phone) {
        return await this.sendNotification({
          recipient_type: 'patient',
          recipient_id: appointment.patient_id,
          recipient_phone: patient.phone,
          recipient_name: `${patient.first_name} ${patient.last_name}`,
          notification_type: 'whatsapp',
          subject: 'Lembrete de Consulta',
          message: '', // Será preenchido pelo template
          template_name: 'Lembrete Consulta',
          template_variables: {
            patient_name: `${patient.first_name} ${patient.last_name}`,
            appointment_date: new Date(appointment.start_time).toLocaleDateString('pt-BR'),
            appointment_time: new Date(appointment.start_time).toLocaleTimeString('pt-BR', { 
              hour: '2-digit', 
              minute: '2-digit' 
            }),
            professional_name: professional ? `${professional.first_name} ${professional.last_name}` : 'Profissional'
          },
          priority: 3,
          source_type: 'appointment_reminder',
          source_reference_id: appointmentId
        });
      }
      
      // Fallback para email se WhatsApp não disponível
      if (patient.email) {
        return await this.sendNotification({
          recipient_type: 'patient',
          recipient_id: appointment.patient_id,
          recipient_email: patient.email,
          recipient_name: `${patient.first_name} ${patient.last_name}`,
          notification_type: 'email',
          subject: 'Lembrete de Consulta',
          message: `Prezado(a) ${patient.first_name}, você tem uma consulta marcada.`,
          priority: 3,
          source_type: 'appointment_reminder',
          source_reference_id: appointmentId
        });
      }
      
      throw new Error('Paciente sem telefone ou email para notificação');
      
    } catch (error) {
      logger.error('Error sending appointment reminder', error as Error);
      throw error;
    }
  }
  
  /**
   * Dashboard de notificações
   */
  async getNotificationStats(dateStart?: string, dateEnd?: string) {
    try {
      let query = supabase
        .from('notifications')
        .select('notification_type, status, priority, created_at')
        .eq('tenant_id', this.tenantId);
        
      if (dateStart) {
        query = query.gte('created_at', dateStart);
      }
      
      if (dateEnd) {
        query = query.lte('created_at', dateEnd);
      }
      
      const { data: notifications } = await query;
      
      if (!notifications) return null;
      
      const stats = {
        total: notifications.length,
        by_type: {
          whatsapp: notifications.filter(n => n.notification_type === 'whatsapp').length,
          sms: notifications.filter(n => n.notification_type === 'sms').length,
          email: notifications.filter(n => n.notification_type === 'email').length,
          push: notifications.filter(n => n.notification_type === 'push').length,
          internal: notifications.filter(n => n.notification_type === 'internal').length
        },
        by_status: {
          sent: notifications.filter(n => n.status === 'sent').length,
          delivered: notifications.filter(n => n.status === 'delivered').length,
          failed: notifications.filter(n => n.status === 'failed').length,
          pending: notifications.filter(n => n.status === 'pending').length
        },
        success_rate: notifications.length > 0 
          ? Math.round((notifications.filter(n => ['sent', 'delivered'].includes(n.status)).length / notifications.length) * 100)
          : 0
      };
      
      return stats;
      
    } catch (error) {
      logger.error('Error getting notification stats', error as Error);
      return null;
    }
  }
  
  /**
   * Agenda notificações automáticas
   * Integra com appointments existente
   */
  async scheduleAutomaticNotifications(): Promise<void> {
    try {
      // Buscar consultas próximas para lembrete
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      
      const { data: upcomingAppointments } = await supabase
        .from('appointments')
        .select(`
          id, start_time,
          patients (first_name, last_name, phone, email)
        `)
        .eq('tenant_id', this.tenantId)
        .eq('status', 'scheduled')
        .gte('start_time', tomorrow.toISOString())
        .lt('start_time', new Date(tomorrow.getTime() + 24 * 60 * 60 * 1000).toISOString());
        
      if (upcomingAppointments) {
        for (const appointment of upcomingAppointments) {
          if (appointment.patients?.phone) {
            await this.sendAppointmentReminder(appointment.id, 24);
          }
        }
      }
      
      // Buscar contas a receber vencendo para cobrança
      const { data: overdueReceivables } = await supabase
        .from('accounts_receivable')
        .select(`
          id, amount, due_date, description,
          customers (name, email, phone)
        `)
        .eq('tenant_id', this.tenantId)
        .eq('status', 'pending')
        .lte('due_date', new Date().toISOString().split('T')[0]);
        
      if (overdueReceivables) {
        for (const receivable of overdueReceivables) {
          if (receivable.customers?.email) {
            await this.sendNotification({
              recipient_type: 'external',
              recipient_email: receivable.customers.email,
              recipient_name: receivable.customers.name,
              notification_type: 'email',
              subject: 'Cobrança em Aberto',
              message: '', // Template será usado
              template_name: 'Cobrança Vencimento',
              template_variables: {
                customer_name: receivable.customers.name,
                amount: receivable.amount.toLocaleString('pt-BR', { 
                  style: 'currency', 
                  currency: 'BRL' 
                }),
                due_date: new Date(receivable.due_date).toLocaleDateString('pt-BR'),
                payment_link: `https://pay.vittasystem.com/invoice/${receivable.id}`
              },
              priority: 4,
              source_type: 'payment_reminder',
              source_reference_id: receivable.id
            });
          }
        }
      }
      
    } catch (error) {
      logger.error('Error scheduling automatic notifications', error as Error);
    }
  }
  
  /**
   * Lista templates disponíveis
   */
  async getTemplates(category?: string) {
    let query = supabase
      .from('notification_templates')
      .select('*')
      .eq('tenant_id', this.tenantId)
      .eq('active', true)
      .order('template_name');
      
    if (category) {
      query = query.eq('category', category);
    }
    
    const { data, error } = await query;
    
    if (error) {
      logger.error('Error fetching templates', error);
      return [];
    }
    
    return data || [];
  }
  
  /**
   * Configurar integração externa
   */
  async setupIntegration(
    integrationType: string, 
    credentials: any, 
    settings?: any
  ): Promise<boolean> {
    try {
      // Criptografar credenciais sensíveis
      const encryptedCredentials = CryptoJS.AES.encrypt(
        JSON.stringify(credentials), 
        'vittasystem-notifications-key'
      ).toString();
      
      const { error } = await supabase
        .from('integration_configurations')
        .upsert({
          tenant_id: this.tenantId,
          integration_type: integrationType,
          integration_name: `${integrationType}_${this.tenantId}`,
          api_credentials: { encrypted: encryptedCredentials },
          api_settings: settings || {},
          active: true,
          monthly_limit: 1000,
          current_usage: 0,
          reset_date: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1).toISOString().split('T')[0]
        });
        
      if (error) throw error;
      
      logger.info('Integration configured successfully', {
        tenantId: this.tenantId,
        integrationType
      });
      
      return true;
      
    } catch (error) {
      logger.error('Error setting up integration', error as Error);
      return false;
    }
  }
}

export default NotificationService;
