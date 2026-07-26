import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';

@Injectable()
export class MailService {
  private resend: Resend;
  private readonly logger = new Logger(MailService.name);

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('RESEND_API_KEY') || 're_test_placeholder';
    this.resend = new Resend(apiKey);
  }

  async sendWelcomeEmail(email: string, firstName: string | null) {
    const name = firstName || 'Nouveau Membre';
    try {
      await this.resend.emails.send({
        from: 'Gyme SAAS <onboarding@resend.dev>', // Use resend's test domain if no custom domain yet
        to: email,
        subject: 'Bienvenue sur Gyme SAAS ! 🏋️',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h2>Bienvenue, ${name} ! 🎉</h2>
            <p>Nous sommes ravis de vous compter parmi nous. Vous pouvez dès à présent consulter le planning et réserver vos prochains cours.</p>
            <a href="${this.configService.get('FRONTEND_URL') || 'http://localhost:3000'}/login" style="display: inline-block; padding: 10px 20px; background-color: #8a61ff; color: white; text-decoration: none; border-radius: 5px;">Se connecter à l'espace</a>
          </div>
        `,
      });
      this.logger.log(`Welcome email sent to ${email}`);
    } catch (error) {
      this.logger.error(`Failed to send welcome email to ${email}:`, error);
    }
  }

  async sendPasswordResetEmail(email: string, resetToken: string) {
    const resetUrl = `${this.configService.get('FRONTEND_URL') || 'http://localhost:3000'}/reset-password?token=${resetToken}`;
    try {
      await this.resend.emails.send({
        from: 'Gyme SAAS <security@resend.dev>',
        to: email,
        subject: 'Réinitialisation de votre mot de passe 🔒',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h2>Réinitialisation demandée</h2>
            <p>Cliquez sur le lien ci-dessous pour créer un nouveau mot de passe. Si vous n'avez pas fait cette demande, ignorez cet email.</p>
            <a href="${resetUrl}" style="display: inline-block; padding: 10px 20px; background-color: #3b82f6; color: white; text-decoration: none; border-radius: 5px;">Réinitialiser mon mot de passe</a>
          </div>
        `,
      });
      this.logger.log(`Reset email sent to ${email}`);
    } catch (error) {
      this.logger.error(`Failed to send reset email to ${email}:`, error);
    }
  }
}
