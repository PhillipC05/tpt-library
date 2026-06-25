import { describe, it, expect } from 'vitest';
import { paginationSchema, createPagination, offsetFromPage, totalPages } from '../pagination.js';

describe('paginationSchema', () => {
  it('parses valid input', () => {
    const result = paginationSchema.parse({ page: 2, pageSize: 50 });
    expect(result).toEqual({ page: 2, pageSize: 50 });
  });

  it('applies defaults', () => {
    const result = paginationSchema.parse({});
    expect(result).toEqual({ page: 1, pageSize: 20 });
  });

  it('rejects page < 1', () => {
    expect(() => paginationSchema.parse({ page: 0 })).toThrow();
  });

  it('rejects pageSize > 100', () => {
    expect(() => paginationSchema.parse({ pageSize: 200 })).toThrow();
  });
});

describe('createPagination', () => {
  it('creates with defaults', () => {
    expect(createPagination()).toEqual({ page: 1, pageSize: 20 });
  });

  it('creates with custom values', () => {
    expect(createPagination(3, 50)).toEqual({ page: 3, pageSize: 50 });
  });
});

describe('offsetFromPage', () => {
  it('calculates offset for page 1', () => {
    expect(offsetFromPage(1, 20)).toBe(0);
  });

  it('calculates offset for page 3', () => {
    expect(offsetFromPage(3, 20)).toBe(40);
  });
});

describe('totalPages', () => {
  it('calculates total pages evenly', () => {
    expect(totalPages(100, 20)).toBe(5);
  });

  it('calculates total pages with remainder', () => {
    expect(totalPages(105, 20)).toBe(6);
  });

  it('returns 0 for 0 items', () => {
    expect(totalPages(0, 20)).toBe(0);
  });
});
