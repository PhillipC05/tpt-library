import { describe, it, expect } from 'vitest';
import { formatMoney, parseMoney, addMoney, subtractMoney, isPositive, isZero, zeroMoney } from '../currency.js';

describe('formatMoney', () => {
  it('formats USD amount', () => {
    expect(formatMoney({ amount: 12.5, currency: 'USD' })).toBe('$12.50');
  });

  it('formats zero amount', () => {
    expect(formatMoney({ amount: 0, currency: 'USD' })).toBe('$0.00');
  });
});

describe('parseMoney', () => {
  it('parses a number', () => {
    expect(parseMoney(10.5)).toEqual({ amount: 10.5, currency: 'USD' });
  });

  it('parses a string', () => {
    expect(parseMoney('25.99')).toEqual({ amount: 25.99, currency: 'USD' });
  });

  it('uses custom currency', () => {
    expect(parseMoney(10, 'EUR')).toEqual({ amount: 10, currency: 'EUR' });
  });

  it('throws on invalid input', () => {
    expect(() => parseMoney('abc')).toThrow('Invalid amount');
  });
});

describe('addMoney', () => {
  it('adds two amounts', () => {
    expect(addMoney({ amount: 10, currency: 'USD' }, { amount: 5.5, currency: 'USD' })).toEqual({
      amount: 15.5,
      currency: 'USD',
    });
  });

  it('throws on currency mismatch', () => {
    expect(() =>
      addMoney({ amount: 10, currency: 'USD' }, { amount: 5, currency: 'EUR' })
    ).toThrow('Currency mismatch');
  });
});

describe('subtractMoney', () => {
  it('subtracts two amounts', () => {
    expect(subtractMoney({ amount: 20, currency: 'USD' }, { amount: 7.5, currency: 'USD' })).toEqual({
      amount: 12.5,
      currency: 'USD',
    });
  });
});

describe('isPositive', () => {
  it('returns true for positive amounts', () => {
    expect(isPositive({ amount: 1, currency: 'USD' })).toBe(true);
  });

  it('returns false for zero', () => {
    expect(isPositive({ amount: 0, currency: 'USD' })).toBe(false);
  });
});

describe('isZero', () => {
  it('returns true for zero', () => {
    expect(isZero({ amount: 0, currency: 'USD' })).toBe(true);
  });

  it('returns false for non-zero', () => {
    expect(isZero({ amount: 0.01, currency: 'USD' })).toBe(false);
  });
});

describe('zeroMoney', () => {
  it('returns zero USD by default', () => {
    expect(zeroMoney()).toEqual({ amount: 0, currency: 'USD' });
  });

  it('returns zero in custom currency', () => {
    expect(zeroMoney('EUR')).toEqual({ amount: 0, currency: 'EUR' });
  });
});
