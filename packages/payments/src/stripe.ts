import Stripe from 'stripe';
import type { Money, PaymentIntent, PaymentProvider } from './index.js';

export class StripePaymentProvider implements PaymentProvider {
  private stripe: Stripe;

  constructor(apiKey: string) {
    this.stripe = new Stripe(apiKey, { apiVersion: '2024-12-18.acacia' });
  }

  async createPaymentIntent(amount: Money, description: string): Promise<PaymentIntent> {
    const intent = await this.stripe.paymentIntents.create({
      amount: Math.round(amount.amount * 100),
      currency: amount.currency.toLowerCase(),
      description,
      automatic_payment_methods: { enabled: true }
    });

    return {
      id: intent.id,
      amount: { amount: intent.amount / 100, currency: intent.currency.toUpperCase() },
      status: this.mapStatus(intent.status)
    };
  }

  async confirmPaymentIntent(paymentIntentId: string): Promise<PaymentIntent> {
    const intent = await this.stripe.paymentIntents.retrieve(paymentIntentId);

    return {
      id: intent.id,
      amount: { amount: intent.amount / 100, currency: intent.currency.toUpperCase() },
      status: this.mapStatus(intent.status)
    };
  }

  async refundPaymentIntent(paymentIntentId: string, amount?: Money): Promise<PaymentIntent> {
    const refundParams: Stripe.RefundCreateParams = { payment_intent: paymentIntentId };
    if (amount) {
      refundParams.amount = Math.round(amount.amount * 100);
    }

    await this.stripe.refunds.create(refundParams);
    const intent = await this.stripe.paymentIntents.retrieve(paymentIntentId);

    return {
      id: intent.id,
      amount: { amount: intent.amount / 100, currency: intent.currency.toUpperCase() },
      status: this.mapStatus(intent.status)
    };
  }

  async createCheckoutSession(params: {
    lineItems: Array<{ priceData: { currency: string; unitAmount: number; productData: { name: string } }; quantity: number }>;
    successUrl: string;
    cancelUrl: string;
    metadata?: Record<string, string>;
  }): Promise<{ sessionId: string; url: string }> {
    const session = await this.stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: params.lineItems.map((item) => ({
        price_data: {
          currency: item.priceData.currency,
          unit_amount: Math.round(item.priceData.unitAmount * 100),
          product_data: { name: item.priceData.productData.name }
        },
        quantity: item.quantity
      })),
      success_url: params.successUrl,
      cancel_url: params.cancelUrl,
      metadata: params.metadata
    });

    return { sessionId: session.id, url: session.url! };
  }

  constructWebhookEvent(payload: Buffer, signature: string, secret: string): Stripe.Event {
    return this.stripe.webhooks.constructEvent(payload, signature, secret);
  }

  private mapStatus(stripeStatus: Stripe.PaymentIntent.Status): PaymentIntent['status'] {
    const map: Record<string, PaymentIntent['status']> = {
      requires_payment_method: 'requires_payment_method',
      requires_confirmation: 'requires_payment_method',
      requires_action: 'requires_payment_method',
      processing: 'processing',
      succeeded: 'succeeded',
      canceled: 'canceled',
      requires_capture: 'processing'
    };
    return map[stripeStatus] ?? 'canceled';
  }
}
