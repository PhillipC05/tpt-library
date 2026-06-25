import { describe, it, expect } from 'vitest';
import { userSchema, loginSchema } from '../user.js';
import { patronSchema } from '../patron.js';
import { catalogRecordSchema } from '../catalog.js';
import { checkoutSchema, returnSchema } from '../circulation.js';
import { placeHoldSchema } from '../hold.js';
import { fineSchema, paymentSchema } from '../payment.js';
import { eventSchema } from '../event.js';

describe('user validators', () => {
  it('validates a valid user', () => {
    expect(userSchema.safeParse({ email: 'a@b.com', name: 'Test', password: '12345678' }).success).toBe(true);
  });

  it('rejects invalid email', () => {
    expect(userSchema.safeParse({ email: 'bad', name: 'Test', password: '12345678' }).success).toBe(false);
  });

  it('rejects short password', () => {
    expect(userSchema.safeParse({ email: 'a@b.com', name: 'Test', password: '123' }).success).toBe(false);
  });
});

describe('login validators', () => {
  it('validates a valid login', () => {
    expect(loginSchema.safeParse({ email: 'a@b.com', password: 'pass' }).success).toBe(true);
  });
});

describe('patron validators', () => {
  it('validates a valid patron', () => {
    expect(patronSchema.safeParse({ name: 'Jane', email: 'j@b.com', barcode: '123' }).success).toBe(true);
  });
});

describe('catalog validators', () => {
  it('validates a valid record', () => {
    expect(catalogRecordSchema.safeParse({ title: 'Book', author: 'Author', format: 'Book' }).success).toBe(true);
  });

  it('rejects empty title', () => {
    expect(catalogRecordSchema.safeParse({ title: '', author: 'Author', format: 'Book' }).success).toBe(false);
  });
});

describe('circulation validators', () => {
  it('validates checkout', () => {
    expect(checkoutSchema.safeParse({ patronBarcode: 'P1', itemBarcode: 'I1' }).success).toBe(true);
  });

  it('validates return', () => {
    expect(returnSchema.safeParse({ itemBarcode: 'I1' }).success).toBe(true);
  });
});

describe('hold validators', () => {
  it('validates place hold', () => {
    expect(
      placeHoldSchema.safeParse({
        patronBarcode: 'P1',
        recordId: '00000000-0000-0000-0000-000000000000',
      }).success
    ).toBe(true);
  });
});

describe('payment validators', () => {
  it('validates fine', () => {
    expect(
      fineSchema.safeParse({
        patronId: '00000000-0000-0000-0000-000000000000',
        description: 'Overdue fine',
        amount: 2.5,
      }).success
    ).toBe(true);
  });

  it('validates payment', () => {
    expect(
      paymentSchema.safeParse({
        patronId: '00000000-0000-0000-0000-000000000000',
        fineIds: ['00000000-0000-0000-0000-000000000000'],
        amount: 2.5,
        method: 'cash',
      }).success
    ).toBe(true);
  });
});

describe('event validators', () => {
  it('validates a valid event', () => {
    expect(
      eventSchema.safeParse({
        title: 'Story Time',
        date: '2026-07-01',
        time: '10:00',
        location: 'Main Branch',
        category: 'Children',
        capacity: 20,
      }).success
    ).toBe(true);
  });
});
