export type Money = {
  amount: number;
  currency: string;
};

export type PaymentIntent = {
  id: string;
  amount: Money;
  status: 'requires_payment_method' | 'processing' | 'succeeded' | 'canceled';
};

export interface PaymentProvider {
  createPaymentIntent(amount: Money, description: string): Promise<PaymentIntent>;
  confirmPaymentIntent(paymentIntentId: string): Promise<PaymentIntent>;
  refundPaymentIntent(paymentIntentId: string, amount?: Money): Promise<PaymentIntent>;
}

export { StripePaymentProvider } from './stripe.js';
export { ManualPaymentProvider } from './manual.js';
export type { FeeLedgerEntry } from './ledger.js';
export { FeeLedger } from './ledger.js';
export type { Receipt, ReceiptItem } from './receipt.js';
export { generateReceipt, formatReceiptAsText, formatReceiptAsHtml } from './receipt.js';
export type { Payment, PaymentReport } from './reporting.js';
export { PaymentReporter } from './reporting.js';
export type { WebhookResult } from './webhook.js';
export { WebhookHandler } from './webhook.js';
