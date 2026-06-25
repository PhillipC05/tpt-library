import type { PaymentProvider } from './index.js';

export type WebhookResult = {
  type: 'payment_confirmed' | 'payment_canceled' | 'unknown';
  paymentIntentId: string;
};

export class WebhookHandler {
  private provider: PaymentProvider;
  private webhookSecret: string;

  constructor(provider: PaymentProvider, webhookSecret: string) {
    this.provider = provider;
    this.webhookSecret = webhookSecret;
  }

  async handle(payload: Buffer, signature: string): Promise<WebhookResult> {
    const event = await this.verifySignature(payload, signature);

    switch (event.type) {
      case 'payment_intent.succeeded':
        return {
          type: 'payment_confirmed',
          paymentIntentId: event.data.object.id,
        };
      case 'payment_intent.canceled':
        return {
          type: 'payment_canceled',
          paymentIntentId: event.data.object.id,
        };
      default:
        return {
          type: 'unknown',
          paymentIntentId: event.data.object.id ?? '',
        };
    }
  }

  private async verifySignature(payload: Buffer, signature: string): Promise<StripeWebhookEvent> {
    const parts = signature.split(',').reduce(
      (acc, part) => {
        const [key, value] = part.split('=');
        if (key && value) acc[key] = value;
        return acc;
      },
      {} as Record<string, string>,
    );

    const timestamp = parts['t'];
    const sig = parts['v1'];

    if (!timestamp || !sig) {
      throw new Error('Invalid webhook signature format');
    }

    const signedPayload = `${timestamp}.${payload.toString('utf8')}`;

    let computedSignature: string;
    if (typeof globalThis.crypto?.subtle?.sign === 'function') {
      const encoder = new TextEncoder();
      const keyData = encoder.encode(this.webhookSecret);
      const data = encoder.encode(signedPayload);
      const key = await globalThis.crypto.subtle.importKey('raw', keyData, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
      const signatureBuffer = await globalThis.crypto.subtle.sign('HMAC', key, data);
      computedSignature = Array.from(new Uint8Array(signatureBuffer))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    } else {
      const { createHmac } = await import('node:crypto');
      computedSignature = createHmac('sha256', this.webhookSecret).update(signedPayload).digest('hex');
    }

    if (computedSignature !== sig) {
      throw new Error('Webhook signature verification failed');
    }

    return JSON.parse(payload.toString('utf8')) as StripeWebhookEvent;
  }
}

type StripeWebhookEvent = {
  id: string;
  type: string;
  data: {
    object: {
      id: string;
      [key: string]: unknown;
    };
  };
};
