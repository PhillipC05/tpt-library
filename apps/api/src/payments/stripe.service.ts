import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { StripePaymentProvider } from '@tpt/payments';
import type { Money, PaymentIntent } from '@tpt/payments';

@Injectable()
export class StripeService implements OnModuleInit {
  private provider: StripePaymentProvider | null = null;

  constructor(private configService: ConfigService) {}

  onModuleInit() {
    const apiKey = this.configService.get<string>('STRIPE_SECRET_KEY');
    if (apiKey) {
      this.provider = new StripePaymentProvider(apiKey);
    }
  }

  private getProvider(): StripePaymentProvider {
    if (!this.provider) {
      throw new Error('Stripe is not configured. Set STRIPE_SECRET_KEY environment variable.');
    }
    return this.provider;
  }

  isConfigured(): boolean {
    return this.provider !== null;
  }

  async createPaymentIntent(amount: Money, description: string): Promise<PaymentIntent> {
    return this.getProvider().createPaymentIntent(amount, description);
  }

  async confirmPaymentIntent(paymentIntentId: string): Promise<PaymentIntent> {
    return this.getProvider().confirmPaymentIntent(paymentIntentId);
  }

  async refundPayment(paymentIntentId: string, amount?: Money): Promise<PaymentIntent> {
    return this.getProvider().refundPaymentIntent(paymentIntentId, amount);
  }

  async createCheckoutSession(params: {
    lineItems: Array<{ priceData: { currency: string; unitAmount: number; productData: { name: string } }; quantity: number }>;
    successUrl: string;
    cancelUrl: string;
    metadata?: Record<string, string>;
  }): Promise<{ sessionId: string; url: string }> {
    return this.getProvider().createCheckoutSession(params);
  }

  constructWebhookEvent(payload: Buffer, signature: string): ReturnType<StripePaymentProvider['constructWebhookEvent']> {
    const secret = this.configService.get<string>('STRIPE_WEBHOOK_SECRET');
    if (!secret) {
      throw new Error('Stripe webhook secret is not configured. Set STRIPE_WEBHOOK_SECRET.');
    }
    return this.getProvider().constructWebhookEvent(payload, signature, secret);
  }
}
