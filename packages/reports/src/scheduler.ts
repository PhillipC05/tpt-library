import type { ReportType, ReportParams } from './types.js';

export interface ScheduledReport {
  id: string;
  type: ReportType;
  params: ReportParams;
  schedule: 'daily' | 'weekly' | 'monthly';
  recipients: string[];
  enabled: boolean;
  lastRun?: string;
  nextRun?: string;
}

export class ReportScheduler {
  private schedules: Map<string, ScheduledReport> = new Map();

  add(schedule: Omit<ScheduledReport, 'id' | 'nextRun'>): ScheduledReport {
    const id = crypto.randomUUID();
    const entry: ScheduledReport = {
      ...schedule,
      id,
      nextRun: this.calculateNextRun(schedule.schedule),
    };
    this.schedules.set(id, entry);
    return entry;
  }

  remove(id: string): boolean {
    return this.schedules.delete(id);
  }

  list(): ScheduledReport[] {
    return Array.from(this.schedules.values());
  }

  getDue(): ScheduledReport[] {
    const now = new Date().toISOString();
    return this.list().filter(
      (s) => s.enabled && s.nextRun && s.nextRun <= now,
    );
  }

  private calculateNextRun(
    schedule: 'daily' | 'weekly' | 'monthly',
  ): string {
    const now = new Date();
    switch (schedule) {
      case 'daily':
        now.setDate(now.getDate() + 1);
        now.setHours(6, 0, 0, 0);
        break;
      case 'weekly':
        now.setDate(now.getDate() + (7 - now.getDay()));
        now.setHours(6, 0, 0, 0);
        break;
      case 'monthly':
        now.setMonth(now.getMonth() + 1, 1);
        now.setHours(6, 0, 0, 0);
        break;
    }
    return now.toISOString();
  }
}
