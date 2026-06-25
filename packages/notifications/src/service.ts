import type { NotificationRecipient, NotificationTemplate, NotificationSender } from "./index.js";
import type { DeliveryLogger } from "./delivery-log.js";
import type { NotificationPreferenceManager } from "./preferences.js";

export type PreferenceCheck = {
  preferenceField: keyof import("./preferences.js").NotificationPreference;
};

export class NotificationService {
  private readonly sender: NotificationSender;
  private readonly preferences: NotificationPreferenceManager;
  private readonly logger: DeliveryLogger;

  constructor(
    sender: NotificationSender,
    preferences: NotificationPreferenceManager,
    logger: DeliveryLogger
  ) {
    this.sender = sender;
    this.preferences = preferences;
    this.logger = logger;
  }

  async notify(
    recipient: NotificationRecipient & { patronId: string },
    template: NotificationTemplate,
    preferenceCheck?: PreferenceCheck
  ): Promise<void> {
    if (preferenceCheck) {
      const prefs = await this.preferences.get(recipient.patronId);
      if (prefs && prefs[preferenceCheck.preferenceField] === false) {
        await this.logger.log({
          recipientEmail: recipient.email,
          subject: template.subject,
          template: preferenceCheck.preferenceField,
          status: "pending",
        });
        return;
      }
    }

    try {
      await this.sender.send(recipient, template);
      await this.logger.log({
        recipientEmail: recipient.email,
        subject: template.subject,
        template: preferenceCheck?.preferenceField ?? "unknown",
        status: "sent",
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      await this.logger.log({
        recipientEmail: recipient.email,
        subject: template.subject,
        template: preferenceCheck?.preferenceField ?? "unknown",
        status: "failed",
        error: message,
      });
    }
  }

  async bulkNotify(
    recipients: Array<NotificationRecipient & { patronId: string }>,
    template: NotificationTemplate,
    preferenceCheck?: PreferenceCheck
  ): Promise<void> {
    await Promise.all(
      recipients.map((recipient) => this.notify(recipient, template, preferenceCheck))
    );
  }
}
