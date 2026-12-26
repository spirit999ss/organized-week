import { Injectable, Logger } from '@nestjs/common';
import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses';

import { ConfigService } from '@nestjs/config';

export interface VerificationEmailPayload {
  to: string;
  firstName: string;
  token: string;
  language?: string | null;
}

export interface PasswordResetEmailPayload {
  to: string;
  firstName: string;
  token: string;
  language?: string | null;
}

export interface SecurityAlertEmailPayload {
  to: string;
  firstName: string;
  event: 'PASSWORD_CHANGED' | 'PASSWORD_RESET' | 'NEW_DEVICE_LOGIN';
  language?: string | null;
}

type SupportedLanguage = 'en' | 'es';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private readonly sesClient: SESClient | null;

  constructor(private readonly configService: ConfigService) {
    const region = process.env.AWS_REGION;
    this.sesClient = region ? new SESClient({ region }) : null;
  }

  private getFromAddress(): string | undefined {
    return process.env.EMAIL_FROM;
  }

  private normalizeLanguage(language?: string | null): SupportedLanguage {
    return language === 'es' ? 'es' : 'en';
  }

  async sendVerificationEmail(payload: VerificationEmailPayload): Promise<void> {
    const frontendUrl = this.configService.get<string>('frontendUrl') ?? 'http://localhost:3001';

    const lang = this.normalizeLanguage(payload.language);

    const verifyUrl = `${frontendUrl}/${lang}/auth/verify-email?token=${encodeURIComponent(payload.token)}`;

    const subject = lang === 'es' ? 'Verifica tu correo electrónico' : 'Verify your email address';

    const text =
      lang === 'es'
        ? `Hola ${payload.firstName},\n\nVerifica tu correo usando este enlace: ${verifyUrl}`
        : `Hi ${payload.firstName},\n\nVerify your email using this link: ${verifyUrl}`;

    await this.sendEmail({
      to: payload.to,
      subject,
      text,
      language: lang,
    });
  }

  async sendPasswordResetEmail(payload: PasswordResetEmailPayload): Promise<void> {
    const frontendUrl = this.configService.get<string>('frontendUrl') ?? 'http://localhost:3001';

    const lang = this.normalizeLanguage(payload.language);

    const resetUrl = `${frontendUrl}/${lang}/auth/reset-password?token=${encodeURIComponent(payload.token)}`;

    const subject = lang === 'es' ? 'Restablece tu contraseña' : 'Reset your password';

    const text =
      lang === 'es'
        ? `Hola ${payload.firstName},\n\nRestablece tu contraseña usando este enlace: ${resetUrl}`
        : `Hi ${payload.firstName},\n\nReset your password using this link: ${resetUrl}`;

    await this.sendEmail({
      to: payload.to,
      subject,
      text,
      language: lang,
    });
  }

  async sendSecurityAlertEmail(payload: SecurityAlertEmailPayload): Promise<void> {
    const lang = this.normalizeLanguage(payload.language);

    const subjectMap: Record<
      SecurityAlertEmailPayload['event'],
      Record<SupportedLanguage, string>
    > = {
      PASSWORD_CHANGED: {
        en: 'Your password was changed',
        es: 'Tu contraseña fue cambiada',
      },
      PASSWORD_RESET: {
        en: 'Your password was reset',
        es: 'Tu contraseña fue restablecida',
      },
      NEW_DEVICE_LOGIN: {
        en: 'New device sign-in',
        es: 'Inicio de sesión en nuevo dispositivo',
      },
    };

    const subject = subjectMap[payload.event][lang];

    const text =
      lang === 'es'
        ? `Hola ${payload.firstName},\n\nSe detectó la siguiente actividad de seguridad: ${payload.event}.`
        : `Hi ${payload.firstName},\n\nSecurity activity was detected: ${payload.event}.`;

    await this.sendEmail({
      to: payload.to,
      subject,
      text,
      language: lang,
    });
  }

  private async sendEmail(params: {
    to: string;
    subject: string;
    text: string;
    language: SupportedLanguage;
  }): Promise<void> {
    const from = this.getFromAddress();

    if (!from || !this.sesClient) {
      this.logger.log(
        `[DEV EMAIL] to=${params.to} subject="${params.subject}" lang=${params.language} body=${params.text}`,
      );
      return;
    }

    try {
      await this.sesClient.send(
        new SendEmailCommand({
          Source: from,
          Destination: { ToAddresses: [params.to] },
          Message: {
            Subject: { Data: params.subject, Charset: 'UTF-8' },
            Body: { Text: { Data: params.text, Charset: 'UTF-8' } },
          },
        }),
      );
    } catch (error) {
      this.logger.error(
        `Failed to send email to ${params.to}`,
        error instanceof Error ? error.stack : String(error),
      );
    }
  }
}
