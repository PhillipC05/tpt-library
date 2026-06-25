import type { Money, PaymentIntent } from './index.js';

export type Payment = {
  id: string;
  amount: Money;
  status: PaymentIntent['status'];
  method: string;
  date: string;
};

export type PaymentReport = {
  period: { from: string; to: string };
  totalCollected: Money;
  totalRefunded: Money;
  netCollected: Money;
  byMethod: Record<string, Money>;
  byDay: Array<{ date: string; amount: Money }>;
};

export class PaymentReporter {
  generateReport(payments: Payment[], from: string, to: string): PaymentReport {
    const inRange = payments.filter((p) => p.date >= from && p.date <= to && p.status === 'succeeded');

    let totalCollected = 0;
    let totalRefunded = 0;
    const byMethod: Record<string, number> = {};
    const byDay: Record<string, number> = {};

    for (const payment of inRange) {
      const amt = payment.amount.amount;

      if (payment.status === 'canceled') {
        totalRefunded += amt;
      } else {
        totalCollected += amt;
      }

      byMethod[payment.method] = (byMethod[payment.method] ?? 0) + amt;
      byDay[payment.date.slice(0, 10)] = (byDay[payment.date.slice(0, 10)] ?? 0) + amt;
    }

    const currency = inRange.length > 0 ? inRange[0].amount.currency : 'USD';

    const byMethodMoney: Record<string, Money> = {};
    for (const [method, amount] of Object.entries(byMethod)) {
      byMethodMoney[method] = { amount, currency };
    }

    const byDayEntries = Object.entries(byDay)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, amount]) => ({ date, amount: { amount, currency } }));

    return {
      period: { from, to },
      totalCollected: { amount: totalCollected, currency },
      totalRefunded: { amount: totalRefunded, currency },
      netCollected: { amount: totalCollected - totalRefunded, currency },
      byMethod: byMethodMoney,
      byDay: byDayEntries,
    };
  }
}
