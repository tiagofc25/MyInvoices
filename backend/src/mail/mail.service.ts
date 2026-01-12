import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';

export interface InvitationEmailData {
  recipientEmail: string;
  recipientName: string;
  companyName: string;
  inviterName: string;
  role: string;
}

export interface ActivationEmailData {
  recipientEmail: string;
  companyName: string;
  activationToken: string;
  role: string;
}

@Injectable()
export class MailService {
  private resend: Resend;
  private readonly logger = new Logger(MailService.name);
  private readonly fromEmail: string;
  private readonly clientUrl: string;

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('resend_api_key');
    if (!apiKey) {
      this.logger.warn('RESEND_API_KEY not configured. Email sending will be disabled.');
    }
    this.resend = new Resend(apiKey);
    this.fromEmail = this.configService.get<string>('mail_from') || 'noreply@myinvoice.app';
    this.clientUrl = this.configService.get<string>('client_url') || 'http://localhost:4200';
  }

  /**
   * Envoie un email d'invitation à un utilisateur existant
   */
  async sendInvitationEmail(data: InvitationEmailData): Promise<void> {
    try {
      const { recipientEmail, recipientName, companyName, inviterName, role } = data;
      
      const roleLabel = this.getRoleLabel(role);

      await this.resend.emails.send({
        from: this.fromEmail,
        to: recipientEmail,
        subject: `Invitation à rejoindre ${companyName} sur MyInvoice`,
        html: `
          <!DOCTYPE html>
          <html>
            <head>
              <meta charset="utf-8">
              <meta name="viewport" content="width=device-width, initial-scale=1.0">
              <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
                .content { background: #ffffff; padding: 30px; border: 1px solid #e5e7eb; border-top: none; }
                .button { display: inline-block; background: #667eea; color: white; padding: 12px 32px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
                .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 0.875rem; }
                .role-badge { display: inline-block; background: #e0e7ff; color: #4338ca; padding: 4px 12px; border-radius: 4px; font-size: 0.875rem; font-weight: 600; }
              </style>
            </head>
            <body>
              <div class="container">
                <div class="header">
                  <h1>🎉 Nouvelle invitation</h1>
                </div>
                <div class="content">
                  <p>Bonjour ${recipientName},</p>
                  <p><strong>${inviterName}</strong> vous a invité à rejoindre le workspace de <strong>${companyName}</strong> sur MyInvoice.</p>
                  <p>Vous avez été ajouté avec le rôle : <span class="role-badge">${roleLabel}</span></p>
                  <p>Vous pouvez maintenant accéder à ce workspace depuis votre tableau de bord.</p>
                  <div style="text-align: center;">
                    <a href="${this.clientUrl}/dashboard" class="button">Accéder à MyInvoice</a>
                  </div>
                  <p style="margin-top: 30px; color: #6b7280; font-size: 0.875rem;">
                    Si vous pensez qu'il s'agit d'une erreur, vous pouvez ignorer cet email.
                  </p>
                </div>
                <div class="footer">
                  <p>MyInvoice - Gestion de facturation simplifiée</p>
                </div>
              </div>
            </body>
          </html>
        `,
      });

      this.logger.log(`Invitation email sent to ${recipientEmail}`);
    } catch (error) {
      this.logger.error(`Failed to send invitation email to ${data.recipientEmail}`, error);
      throw new Error('Failed to send invitation email');
    }
  }

  /**
   * Envoie un email d'activation avec token pour un nouvel utilisateur
   */
  async sendActivationEmail(data: ActivationEmailData): Promise<void> {
    try {
      const { recipientEmail, companyName, activationToken, role } = data;
      
      const roleLabel = this.getRoleLabel(role);
      const activationUrl = `${this.clientUrl}/activate?token=${activationToken}`;

      await this.resend.emails.send({
        from: this.fromEmail,
        to: recipientEmail,
        subject: `Activez votre compte MyInvoice - Invitation de ${companyName}`,
        html: `
          <!DOCTYPE html>
          <html>
            <head>
              <meta charset="utf-8">
              <meta name="viewport" content="width=device-width, initial-scale=1.0">
              <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
                .content { background: #ffffff; padding: 30px; border: 1px solid #e5e7eb; border-top: none; }
                .button { display: inline-block; background: #667eea; color: white; padding: 12px 32px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
                .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 0.875rem; }
                .role-badge { display: inline-block; background: #e0e7ff; color: #4338ca; padding: 4px 12px; border-radius: 4px; font-size: 0.875rem; font-weight: 600; }
                .warning { background: #fef3c7; border-left: 4px solid #f59e0b; padding: 12px; margin: 20px 0; border-radius: 4px; }
              </style>
            </head>
            <body>
              <div class="container">
                <div class="header">
                  <h1>✨ Bienvenue sur MyInvoice</h1>
                </div>
                <div class="content">
                  <p>Bonjour,</p>
                  <p><strong>${companyName}</strong> vous a invité à rejoindre leur workspace sur MyInvoice.</p>
                  <p>Vous avez été ajouté avec le rôle : <span class="role-badge">${roleLabel}</span></p>
                  <p>Pour commencer, vous devez activer votre compte et définir votre mot de passe.</p>
                  <div style="text-align: center;">
                    <a href="${activationUrl}" class="button">Activer mon compte</a>
                  </div>
                  <div class="warning">
                    <strong>⚠️ Important :</strong> Ce lien est valide pendant 48 heures.
                  </div>
                  <p style="margin-top: 20px; color: #6b7280; font-size: 0.875rem;">
                    Si le bouton ne fonctionne pas, copiez et collez ce lien dans votre navigateur :<br>
                    <code style="background: #f3f4f6; padding: 8px; display: block; margin-top: 8px; word-break: break-all;">${activationUrl}</code>
                  </p>
                  <p style="margin-top: 30px; color: #6b7280; font-size: 0.875rem;">
                    Si vous n'avez pas demandé cette invitation, vous pouvez ignorer cet email.
                  </p>
                </div>
                <div class="footer">
                  <p>MyInvoice - Gestion de facturation simplifiée</p>
                </div>
              </div>
            </body>
          </html>
        `,
      });

      this.logger.log(`Activation email sent to ${recipientEmail}`);
    } catch (error) {
      this.logger.error(`Failed to send activation email to ${data.recipientEmail}`, error);
      throw new Error('Failed to send activation email');
    }
  }

  private getRoleLabel(role: string): string {
    const labels: { [key: string]: string } = {
      'admin': 'Administrateur',
      'member': 'Membre',
      'viewer': 'Lecteur'
    };
    return labels[role] || role;
  }
}

