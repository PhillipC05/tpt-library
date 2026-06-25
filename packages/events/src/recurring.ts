import { Event } from './types.js';

export interface RecurrenceConfig {
  frequency: 'daily' | 'weekly' | 'monthly';
  interval: number;
  endDate?: string;
}

export class RecurringEvent {
  generateOccurrences(baseEvent: Event, count: number): Event[] {
    const config = this.parseRecurrence(baseEvent.recurrenceRule ?? '');
    const occurrences: Event[] = [];

    let currentDate = new Date(baseEvent.date);

    for (let i = 0; i < count; i++) {
      if (config.endDate && currentDate > new Date(config.endDate)) break;

      const occurrence: Event = {
        ...baseEvent,
        id: crypto.randomUUID(),
        date: currentDate.toISOString().slice(0, 10),
        registered: 0,
        status: 'active',
      };
      occurrences.push(occurrence);

      currentDate = this.shiftDate(currentDate, config.frequency, config.interval);
    }

    return occurrences;
  }

  parseRecurrence(rule: string): RecurrenceConfig {
    const normalized = rule.toUpperCase();

    switch (normalized) {
      case 'WEEKLY':
        return { frequency: 'weekly', interval: 1 };
      case 'BIWEEKLY':
        return { frequency: 'weekly', interval: 2 };
      case 'MONTHLY':
        return { frequency: 'monthly', interval: 1 };
      default: {
        const match = normalized.match(/^(DAILY|WEEKLY|MONTHLY)(?:\/(\d+))?$/);
        if (match) {
          return {
            frequency: match[1].toLowerCase() as RecurrenceConfig['frequency'],
            interval: match[2] ? parseInt(match[2], 10) : 1,
          };
        }
        return { frequency: 'weekly', interval: 1 };
      }
    }
  }

  private shiftDate(date: Date, frequency: string, interval: number): Date {
    const result = new Date(date);
    switch (frequency) {
      case 'daily':
        result.setDate(result.getDate() + interval);
        break;
      case 'weekly':
        result.setDate(result.getDate() + 7 * interval);
        break;
      case 'monthly':
        result.setMonth(result.getMonth() + interval);
        break;
    }
    return result;
  }
}
