interface LoanRecord {
  loanDate: string;
  returnDate?: string;
  [key: string]: unknown;
}

export class HistoryRetentionService {
  async getCirculationHistory(_patronId: string, _retentionDays: number): Promise<LoanRecord[]> {
    return [];
  }

  isWithinRetention(date: string, retentionDays: boolean): boolean {
    if (!retentionDays) {
      return false;
    }

    const recordDate = new Date(date);
    const now = new Date();
    const diffTime = now.getTime() - recordDate.getTime();
    const diffDays = diffTime / (1000 * 60 * 60 * 24);
    return diffDays <= 365;
  }

  maskSensitiveData(record: Record<string, unknown>): Record<string, unknown> {
    const masked = { ...record };

    if (typeof masked.email === 'string') {
      masked.email = this.maskEmail(masked.email);
    }

    if (typeof masked.phone === 'string') {
      masked.phone = this.maskPhone(masked.phone);
    }

    if (typeof masked.address === 'string') {
      masked.address = '[MASKED]';
    }

    return masked;
  }

  private maskEmail(email: string): string {
    const [local, domain] = email.split('@');
    if (!domain) return '[MASKED]';
    const maskedLocal = local[0] + '***' + local[local.length - 1];
    return `${maskedLocal}@${domain}`;
  }

  private maskPhone(phone: string): string {
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 4) return '[MASKED]';
    return '***-***-' + digits.slice(-4);
  }
}