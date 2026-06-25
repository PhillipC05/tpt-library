interface AuditLogEntry {
  createdAt: string;
  [key: string]: unknown;
}

interface PurgeResult {
  purged: number;
  kept: number;
}

export class AuditRetentionService {
  private readonly retentionDays: number;

  constructor(retentionPolicy: { days: number }) {
    this.retentionDays = retentionPolicy.days;
  }

  getRetentionDate(): Date {
    const now = new Date();
    now.setDate(now.getDate() - this.retentionDays);
    return now;
  }

  shouldRetain(logDate: Date): boolean {
    const retentionDate = this.getRetentionDate();
    return logDate > retentionDate;
  }

  getLogsForDeletion(logs: AuditLogEntry[]): AuditLogEntry[] {
    const retentionDate = this.getRetentionDate();
    return logs.filter((log) => new Date(log.createdAt) < retentionDate);
  }

  purgeOldLogs(logs: AuditLogEntry[]): PurgeResult {
    const toDelete = this.getLogsForDeletion(logs);
    return {
      purged: toDelete.length,
      kept: logs.length - toDelete.length,
    };
  }
}