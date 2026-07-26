import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';
import { render } from '@react-email/render';
import * as React from 'react';
import WelcomeEmail from './templates/WelcomeEmail';
import ResetPasswordEmail from './templates/ResetPasswordEmail';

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
    const loginUrl = `${this.configService.get('FRONTEND_URL') || 'http://localhost:3000'}/login`;
    
    try {
      const html = await render(React.createElement(WelcomeEmail, { name, loginUrl }));
      
      await this.resend.emails.send({
        from: 'Gyme SAAS <onboarding@resend.dev>', // Use resend's test domain if no custom domain yet
        to: email,
        subject: 'Bienvenue sur Gyme SAAS ! 🏋️',
        html,
      });
      this.logger.log(`Welcome email sent to ${email}`);
    } catch (error) {
      this.logger.error(`Failed to send welcome email to ${email}:`, error);
    }
  }

  async sendPasswordResetEmail(email: string, resetToken: string) {
    const resetUrl = `${this.configService.get('FRONTEND_URL') || 'http://localhost:3000'}/reset-password?token=${resetToken}`;
    
    try {
      const html = await render(React.createElement(ResetPasswordEmail, { resetUrl }));

      await this.resend.emails.send({
        from: 'Gyme SAAS <security@resend.dev>',
        to: email,
        subject: 'Réinitialisation de votre mot de passe 🔒',
        html,
      });
      this.logger.log(`Reset email sent to ${email}`);
    } catch (error) {
      this.logger.error(`Failed to send reset email to ${email}:`, error);
    }
  }
}
