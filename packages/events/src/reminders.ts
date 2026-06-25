export type ReminderType = '24h' | '1h' | 'custom';

export interface ReminderConfig {
  eventId: string;
  type: ReminderType;
  customMinutes?: number;
}

export class ReminderService {
  private reminders = new Map<string, ReminderConfig>();

  schedule(reminder: ReminderConfig): void {
    this.reminders.set(reminder.eventId, reminder);
  }

  cancel(eventId: string): void {
    this.reminders.delete(eventId);
  }

  getUpcoming(): ReminderConfig[] {
    return Array.from(this.reminders.values());
  }

  checkAndSend(): string[] {
    const now = Date.now();
    const due: string[] = [];

    for (const [eventId, reminder] of this.reminders) {
      const thresholdMs = this.getThresholdMs(reminder.type, reminder.customMinutes);
      if (thresholdMs !== null && now % thresholdMs < 3600000) {
        due.push(eventId);
      }
    }

    return due;
  }

  private getThresholdMs(type: ReminderType, customMinutes?: number): number | null {
    switch (type) {
      case '24h':
        return 24 * 60 * 60 * 1000;
      case '1h':
        return 60 * 60 * 1000;
      case 'custom':
        return customMinutes ? customMinutes * 60 * 1000 : null;
      default:
        return null;
    }
  }
}
