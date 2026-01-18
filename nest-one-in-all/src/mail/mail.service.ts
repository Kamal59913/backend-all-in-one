// src/mail/mail.service.ts
import { Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';
import Handlebars from 'handlebars';
import mjml2html from 'mjml';

@Injectable()
export class EmailService {
  noReplyFrom!: any;

  constructor(
    private mailer: MailerService,
    private config: ConfigService,
  ) {
    this.noReplyFrom = this.config.get('MAIL_FROM_NO_REPLY');
  }

  private async compileMjmlTemplate(
    templateName: string,
    context: any,
  ): Promise<string> {
    const filePath = path.join(__dirname, 'templates', `${templateName}.mjml`);
    const source = await fs.promises.readFile(filePath, 'utf-8');
    const compiled = Handlebars.compile(source)(context);
    const { html, errors } = mjml2html(compiled);

    if (errors && errors.length > 0) {
      console.error('MJML Errors:', errors);
    }

    return html;
  }

  async sendTemplateEmail(
    to: string,
    template: string,
    context: any,
    from?: string,
  ) {
    const html = await this.compileMjmlTemplate(template, context);

    return this.mailer.sendMail({
      to,
      subject: `📧 ${template.replace(/[-_]/g, ' ').toUpperCase()}`,
      html,
      ...(from ? { from } : { from: this.noReplyFrom }),
    });
  }

  async sendPlainEmail(
    to: string,
    subject: string,
    text: string,
    from?: string,
  ) {
    return this.mailer.sendMail({
      to,
      subject,
      text,
      ...(from ? { from } : { from: this.noReplyFrom }),
    });
  }
}
