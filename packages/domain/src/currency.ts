export type Money = {
  amount: number;
  currency: string;
};

export function formatMoney(money: Money): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: money.currency,
  }).format(money.amount);
}

export function parseMoney(amount: string | number, currency = 'USD'): Money {
  const parsed = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (Number.isNaN(parsed)) throw new Error(`Invalid amount: ${amount}`);
  return { amount: Math.round(parsed * 100) / 100, currency };
}

export function addMoney(a: Money, b: Money): Money {
  if (a.currency !== b.currency) throw new Error('Currency mismatch');
  return { amount: Math.round((a.amount + b.amount) * 100) / 100, currency: a.currency };
}

export function subtractMoney(a: Money, b: Money): Money {
  if (a.currency !== b.currency) throw new Error('Currency mismatch');
  return { amount: Math.round((a.amount - b.amount) * 100) / 100, currency: a.currency };
}

export function isPositive(money: Money): boolean {
  return money.amount > 0;
}

export function isZero(money: Money): boolean {
  return money.amount === 0;
}

export function zeroMoney(currency = 'USD'): Money {
  return { amount: 0, currency };
}
