export type NotificationRecipient = {
  email: string;
  name?: string;
};

export type NotificationTemplate = {
  subject: string;
  html: string;
  text?: string;
};

export interface NotificationSender {
  send(recipient: NotificationRecipient, template: NotificationTemplate): Promise<void>;
}

export function createPlainTextTemplate(subject: string, text: string): NotificationTemplate {
  return {
    subject,
    text,
    html: `<pre>${text.replace(/[&<>]/g, (character) => {
      const entities: Record<string, string> = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;'
      };
      return entities[character] ?? character;
    })}</pre>`
  };
}

export type { SmtpConfig } from "./smtp.js";
export { createSmtpTransport } from "./smtp.js";

export { SmtpNotificationSender } from "./sender.js";

export {
  holdAvailableTemplate,
  dueSoonTemplate,
  overdueTemplate,
  eventConfirmationTemplate,
  eventReminderTemplate,
  accountWelcomeTemplate,
} from "./templates.js";

export type { NotificationPreference, NotificationPreferenceManager } from "./preferences.js";

export type { DeliveryLogEntry, DeliveryLogger } from "./delivery-log.js";

export { NotificationService } from "./service.js";
export type { PreferenceCheck } from "./service.js";
