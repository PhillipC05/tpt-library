import { describe, it, expect } from 'vitest';
import { formatDate, formatDateTime, formatRelative, addDays, daysBetween, isOverdue, toISODate } from '../date.js';

describe('formatDate', () => {
  it('formats a Date object', () => {
    expect(formatDate(new Date('2026-01-15'))).toBe('January 15, 2026');
  });

  it('formats a date string', () => {
    expect(formatDate('2026-12-25')).toBe('December 25, 2026');
  });
});

describe('formatDateTime', () => {
  it('formats a date with time', () => {
    const result = formatDateTime(new Date('2026-06-15T14:30:00Z'));
    expect(result).toContain('Jun');
    expect(result).toContain('2026');
  });
});

describe('formatRelative', () => {
  it('returns Today for current date', () => {
    expect(formatRelative(new Date())).toBe('Today');
  });

  it('returns Yesterday for yesterday', () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    expect(formatRelative(yesterday)).toBe('Yesterday');
  });

  it('returns days ago for recent dates', () => {
    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
    expect(formatRelative(threeDaysAgo)).toBe('3 days ago');
  });
});

describe('addDays', () => {
  it('adds days to a date', () => {
    const result = addDays(new Date('2026-01-01'), 10);
    expect(result.getDate()).toBe(11);
  });

  it('adds days to a date string', () => {
    const result = addDays('2026-01-01', 5);
    expect(result.getDate()).toBe(6);
  });
});

describe('daysBetween', () => {
  it('calculates days between two dates', () => {
    expect(daysBetween('2026-01-01', '2026-01-10')).toBe(9);
  });

  it('returns 0 for same date', () => {
    expect(daysBetween('2026-06-15', '2026-06-15')).toBe(0);
  });
});

describe('isOverdue', () => {
  it('returns true for past dates', () => {
    expect(isOverdue('2020-01-01')).toBe(true);
  });

  it('returns false for future dates', () => {
    const future = new Date();
    future.setDate(future.getDate() + 10);
    expect(isOverdue(future)).toBe(false);
  });
});

describe('toISODate', () => {
  it('returns YYYY-MM-DD format', () => {
    expect(toISODate(new Date('2026-03-15T12:00:00Z'))).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
