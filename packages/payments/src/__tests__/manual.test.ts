import { describe, it, expect } from 'vitest';
import { ManualPaymentProvider } from '../manual.js';
import type { Money } from '../index.js';

const testAmount: Money = { amount: 2500, currency: 'USD' };

describe('ManualPaymentProvider', () => {
  describe('createPaymentIntent', () => {
    it('creates an intent with pending status', async () => {
      const provider = new ManualPaymentProvider();
      const intent = await provider.createPaymentIntent(testAmount, 'Late fee');

      expect(intent.id).toMatch(/^manual_/);
      expect(intent.amount).toEqual(testAmount);
      expect(intent.status).toBe('requires_payment_method');
    });

    it('creates unique IDs', async () => {
      const provider = new ManualPaymentProvider();
      const a = await provider.createPaymentIntent(testAmount, 'Fee 1');
      const b = await provider.createPaymentIntent(testAmount, 'Fee 2');
      expect(a.id).not.toBe(b.id);
    });
  });

  describe('confirmPaymentIntent', () => {
    it('marks intent as succeeded', async () => {
      const provider = new ManualPaymentProvider();
      const created = await provider.createPaymentIntent(testAmount, 'Fee');
      const confirmed = await provider.confirmPaymentIntent(created.id);

      expect(confirmed.status).toBe('succeeded');
      expect(confirmed.id).toBe(created.id);
    });

    it('throws for non-existent intent', async () => {
      const provider = new ManualPaymentProvider();
      await expect(provider.confirmPaymentIntent('fake-id')).rejects.toThrow(
        'Payment intent fake-id not found',
      );
    });
  });

  describe('refundPaymentIntent', () => {
    it('marks intent as canceled', async () => {
      const provider = new ManualPaymentProvider();
      const created = await provider.createPaymentIntent(testAmount, 'Fee');
      const refunded = await provider.refundPaymentIntent(created.id);

      expect(refunded.status).toBe('canceled');
      expect(refunded.id).toBe(created.id);
    });

    it('throws for non-existent intent', async () => {
      const provider = new ManualPaymentProvider();
      await expect(provider.refundPaymentIntent('fake-id')).rejects.toThrow(
        'Payment intent fake-id not found',
      );
    });
  });

  describe('instance isolation', () => {
    it('different instances have separate state', async () => {
      const provider1 = new ManualPaymentProvider();
      const provider2 = new ManualPaymentProvider();

      const intent1 = await provider1.createPaymentIntent(testAmount, 'Fee 1');
      await provider1.confirmPaymentIntent(intent1.id);

      const intent2 = await provider2.createPaymentIntent(testAmount, 'Fee 2');

      const confirmed1 = await provider1.confirmPaymentIntent(intent1.id);
      expect(confirmed1.status).toBe('succeeded');

      await expect(provider2.confirmPaymentIntent(intent1.id)).rejects.toThrow('not found');
      expect(intent2.status).toBe('requires_payment_method');
    });
  });
});
