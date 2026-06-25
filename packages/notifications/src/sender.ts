import type { NotificationRecipient, NotificationTemplate, NotificationSender } from "./index.js";
import type { SmtpConfig } from "./smtp.js";
import { createSmtpTransport } from "./smtp.js";

export class SmtpNotificationSender implements NotificationSender {
  private readonly transporter: ReturnType<typeof createSmtpTransport>;
  private readonly fromName: string;
  private readonly fromEmail: string;

  constructor(config: SmtpConfig) {
    this.transporter = createSmtpTransport(config);
    this.fromName = config.fromName;
    this.fromEmail = config.fromEmail;
  }

  async send(recipient: NotificationRecipient, template: NotificationTemplate): Promise<void> {
    await this.transporter.sendMail({
      from: `${this.fromName} <${this.fromEmail}>`,
      to: recipient.email,
      subject: template.subject,
      html: template.html,
      text: template.text,
    });
  }
}
