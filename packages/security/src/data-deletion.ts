interface DeletionResult {
  anonymized: boolean;
  fields: string[];
}

interface DeletionCheck {
  deletable: boolean;
  reason?: string;
}

interface RetentionPolicy {
  circulationHistoryDays: number;
  auditLogDays: number;
  notificationDays: number;
}

export class DataDeletionService {
  private readonly anonymizableFields = [
    'email',
    'phone',
    'address',
    'name',
    'dateOfBirth',
    'ssn',
    'creditCard',
  ];

  private readonly retentionPolicy: RetentionPolicy = {
    circulationHistoryDays: 365,
    auditLogDays: 2555,
    notificationDays: 90,
  };

  async anonymizePatron(_patronId: string): Promise<DeletionResult> {
    return {
      anonymized: true,
      fields: this.anonymizableFields,
    };
  }

  async canDelete(_patronId: string): Promise<DeletionCheck> {
    return {
      deletable: true,
    };
  }

  getRetentionPolicy(): RetentionPolicy {
    return { ...this.retentionPolicy };
  }

  redactForPrivacy(record: unknown, fields: string[]): unknown {
    if (typeof record !== 'object' || record === null) {
      return record;
    }

    const redacted = { ...(record as Record<string, unknown>) };

    for (const field of fields) {
      if (field in redacted) {
        redacted[field] = '[REDACTED]';
      }
    }

    return redacted;
  }
}