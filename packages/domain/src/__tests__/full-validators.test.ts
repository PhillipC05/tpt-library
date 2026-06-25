import { describe, it, expect } from 'vitest';
import {
  updateUserSchema,
  resetPasswordSchema,
  roleSchema,
  catalogSearchSchema,
  patronSearchSchema,
  eventSearchSchema,
  loanSearchSchema,
  holdSearchSchema,
  fineSearchSchema,
} from '../index.js';

describe('updateUserSchema', () => {
  it('allows partial updates without password', () => {
    const result = updateUserSchema.safeParse({ name: 'New Name' });
    expect(result.success).toBe(true);
  });

  it('allows empty object (no fields required)', () => {
    const result = updateUserSchema.safeParse({});
    expect(result.success).toBe(true);
  });

  it('rejects password field', () => {
    const result = updateUserSchema.safeParse({ name: 'Test', password: 'secret' });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).not.toHaveProperty('password');
    }
  });

  it('validates email format if provided', () => {
    const result = updateUserSchema.safeParse({ email: 'not-an-email' });
    expect(result.success).toBe(false);
  });

  it('accepts valid email', () => {
    const result = updateUserSchema.safeParse({ email: 'user@example.com' });
    expect(result.success).toBe(true);
  });
});

describe('resetPasswordSchema', () => {
  it('accepts valid token and password', () => {
    const result = resetPasswordSchema.safeParse({
      token: 'abc123',
      password: 'newpassword',
    });
    expect(result.success).toBe(true);
  });

  it('rejects empty token', () => {
    const result = resetPasswordSchema.safeParse({ token: '', password: 'newpassword' });
    expect(result.success).toBe(false);
  });

  it('rejects short password', () => {
    const result = resetPasswordSchema.safeParse({ token: 'abc', password: 'short' });
    expect(result.success).toBe(false);
  });

  it('rejects missing fields', () => {
    const result = resetPasswordSchema.safeParse({});
    expect(result.success).toBe(false);
  });
});

describe('roleSchema', () => {
  it('accepts valid role with permissions', () => {
    const result = roleSchema.safeParse({
      name: 'Admin',
      permissions: ['catalog:read', 'catalog:write'],
    });
    expect(result.success).toBe(true);
  });

  it('accepts empty permissions array', () => {
    const result = roleSchema.safeParse({ name: 'Viewer', permissions: [] });
    expect(result.success).toBe(true);
  });

  it('rejects non-array permissions', () => {
    const result = roleSchema.safeParse({ name: 'Role', permissions: 'read' });
    expect(result.success).toBe(false);
  });

  it('rejects empty name', () => {
    const result = roleSchema.safeParse({ name: '', permissions: [] });
    expect(result.success).toBe(false);
  });
});

describe('catalogSearchSchema', () => {
  it('defaults to page 1 and pageSize 20', () => {
    const result = catalogSearchSchema.safeParse({});
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.page).toBe(1);
      expect(result.data.pageSize).toBe(20);
      expect(result.data.q).toBe('');
    }
  });

  it('accepts valid search params', () => {
    const result = catalogSearchSchema.safeParse({ q: 'javascript', format: 'Book' });
    expect(result.success).toBe(true);
  });

  it('rejects pageSize over 100', () => {
    const result = catalogSearchSchema.safeParse({ pageSize: 101 });
    expect(result.success).toBe(false);
  });

  it('rejects negative page', () => {
    const result = catalogSearchSchema.safeParse({ page: -1 });
    expect(result.success).toBe(false);
  });
});

describe('patronSearchSchema', () => {
  it('defaults to page 1 and pageSize 20', () => {
    const result = patronSearchSchema.safeParse({});
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.page).toBe(1);
      expect(result.data.pageSize).toBe(20);
      expect(result.data.q).toBe('');
    }
  });

  it('accepts status filter', () => {
    const result = patronSearchSchema.safeParse({ status: 'active' });
    expect(result.success).toBe(true);
  });

  it('rejects invalid status', () => {
    const result = patronSearchSchema.safeParse({ status: 'invalid' });
    expect(result.success).toBe(false);
  });
});

describe('eventSearchSchema', () => {
  it('defaults to page 1 and pageSize 20', () => {
    const result = eventSearchSchema.safeParse({});
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.page).toBe(1);
      expect(result.data.pageSize).toBe(20);
    }
  });

  it('accepts category filter', () => {
    const result = eventSearchSchema.safeParse({ category: 'Children' });
    expect(result.success).toBe(true);
  });

  it('accepts upcoming boolean', () => {
    const result = eventSearchSchema.safeParse({ upcoming: true });
    expect(result.success).toBe(true);
  });
});

describe('loanSearchSchema', () => {
  it('defaults to page 1, pageSize 20, status "all"', () => {
    const result = loanSearchSchema.safeParse({});
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.page).toBe(1);
      expect(result.data.pageSize).toBe(20);
      expect(result.data.status).toBe('all');
    }
  });

  it('accepts valid status filter', () => {
    const result = loanSearchSchema.safeParse({ status: 'overdue' });
    expect(result.success).toBe(true);
  });

  it('rejects invalid status', () => {
    const result = loanSearchSchema.safeParse({ status: 'invalid' });
    expect(result.success).toBe(false);
  });
});

describe('holdSearchSchema', () => {
  it('defaults to page 1, pageSize 20, status "all"', () => {
    const result = holdSearchSchema.safeParse({});
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.page).toBe(1);
      expect(result.data.pageSize).toBe(20);
      expect(result.data.status).toBe('all');
    }
  });

  it('accepts valid status filter', () => {
    const result = holdSearchSchema.safeParse({ status: 'pending' });
    expect(result.success).toBe(true);
  });

  it('rejects invalid status', () => {
    const result = holdSearchSchema.safeParse({ status: 'nonsense' });
    expect(result.success).toBe(false);
  });
});

describe('fineSearchSchema', () => {
  it('defaults to page 1, pageSize 20, status "all"', () => {
    const result = fineSearchSchema.safeParse({});
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.page).toBe(1);
      expect(result.data.pageSize).toBe(20);
      expect(result.data.status).toBe('all');
    }
  });

  it('accepts valid status filter', () => {
    const result = fineSearchSchema.safeParse({ status: 'unpaid' });
    expect(result.success).toBe(true);
  });

  it('rejects invalid status', () => {
    const result = fineSearchSchema.safeParse({ status: 'bogus' });
    expect(result.success).toBe(false);
  });
});
