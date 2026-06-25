import type { Money } from './index.js';

export type FeeLedgerEntry = {
  id: string;
  patronId: string;
  amount: Money;
  type: 'fine' | 'payment' | 'refund' | 'waiver';
  description: string;
  reference?: string;
  createdAt: string;
};

export class FeeLedger {
  private entries = new Map<string, FeeLedgerEntry>();

  addEntry(entry: FeeLedgerEntry): void {
    this.entries.set(entry.id, entry);
  }

  getEntries(patronId: string): FeeLedgerEntry[] {
    return [...this.entries.values()]
      .filter((e) => e.patronId === patronId)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  getBalance(patronId: string): Money {
    const entries = this.getEntries(patronId);
    if (entries.length === 0) {
      return { amount: 0, currency: 'USD' };
    }

    let total = 0;
    const currency = entries[0].amount.currency;

    for (const entry of entries) {
      switch (entry.type) {
        case 'fine':
          total += entry.amount.amount;
          break;
        case 'payment':
        case 'refund':
        case 'waiver':
          total -= entry.amount.amount;
          break;
      }
    }

    return { amount: total, currency };
  }

  getEntriesByDateRange(from: string, to: string): FeeLedgerEntry[] {
    return [...this.entries.values()]
      .filter((e) => e.createdAt >= from && e.createdAt <= to)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }
}
