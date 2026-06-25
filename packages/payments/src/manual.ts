import type { Money, PaymentIntent, PaymentProvider } from './index.js';

export class ManualPaymentProvider implements PaymentProvider {
  private intents = new Map<string, PaymentIntent>();

  async createPaymentIntent(amount: Money, _description: string): Promise<PaymentIntent> {
    const id = `manual_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    const intent: PaymentIntent = {
      id,
      amount,
      status: 'requires_payment_method',
    };
    this.intents.set(id, intent);
    return { ...intent };
  }

  async confirmPaymentIntent(paymentIntentId: string): Promise<PaymentIntent> {
    const intent = this.intents.get(paymentIntentId);
    if (!intent) throw new Error(`Payment intent ${paymentIntentId} not found`);

    intent.status = 'succeeded';
    return { ...intent };
  }

  async refundPaymentIntent(paymentIntentId: string): Promise<PaymentIntent> {
    const intent = this.intents.get(paymentIntentId);
    if (!intent) throw new Error(`Payment intent ${paymentIntentId} not found`);

    intent.status = 'canceled';
    return { ...intent };
  }
}
