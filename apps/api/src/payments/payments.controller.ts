import { Controller, Get, Post, Param, Query, Body, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { PermissionsGuard } from '../common/guards/permissions.guard.js';
import { RequirePermissions } from '../common/decorators/permissions.decorator.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { PaymentsService } from './payments.service.js';
import { StripeService } from './stripe.service.js';
import type { Request } from 'express';

@ApiTags('Payments')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard, PermissionsGuard)
@Controller('payments')
export class PaymentsController {
  constructor(
    private paymentsService: PaymentsService,
    private stripeService: StripeService
  ) {}

  @Post()
  @RequirePermissions('payments:create')
  @ApiOperation({ summary: 'Create a manual payment' })
  async create(
    @Body() dto: { patronId: string; libraryId: string; fineId?: string; amount: number; method: string; transactionReference?: string },
    @CurrentUser() user: { sub: string }
  ) {
    return this.paymentsService.createPayment(dto, user.sub);
  }

  @Post('stripe/intent')
  @RequirePermissions('payments:create')
  @ApiOperation({ summary: 'Create a Stripe payment intent' })
  async createStripeIntent(
    @Body() dto: { amount: number; currency: string; description: string; patronId: string; fineId?: string; libraryId: string }
  ) {
    const intent = await this.stripeService.createPaymentIntent(
      { amount: dto.amount, currency: dto.currency },
      dto.description
    );

    return {
      paymentIntentId: intent.id,
      clientSecret: intent.id,
      amount: intent.amount,
      status: intent.status,
      patronId: dto.patronId,
      fineId: dto.fineId,
      libraryId: dto.libraryId
    };
  }

  @Post('stripe/confirm')
  @RequirePermissions('payments:create')
  @ApiOperation({ summary: 'Confirm a Stripe payment and record it' })
  async confirmStripePayment(
    @Body() dto: { paymentIntentId: string; patronId: string; fineId?: string; libraryId: string },
    @CurrentUser() user: { sub: string }
  ) {
    const intent = await this.stripeService.confirmPaymentIntent(dto.paymentIntentId);

    if (intent.status === 'succeeded') {
      const payment = await this.paymentsService.createPayment(
        {
          patronId: dto.patronId,
          libraryId: dto.libraryId,
          fineId: dto.fineId,
          amount: intent.amount.amount,
          method: 'CARD',
          transactionReference: intent.id
        },
        user.sub
      );
      return { payment, stripeIntent: intent };
    }

    return { stripeIntent: intent };
  }

  @Post('stripe/refund')
  @RequirePermissions('payments:create')
  @ApiOperation({ summary: 'Refund a Stripe payment' })
  async refundStripePayment(
    @Body() dto: { paymentIntentId: string; amount?: number; currency?: string }
  ) {
    const refundAmount = dto.amount && dto.currency
      ? { amount: dto.amount, currency: dto.currency }
      : undefined;
    return this.stripeService.refundPayment(dto.paymentIntentId, refundAmount);
  }

  @Post('stripe/checkout')
  @RequirePermissions('payments:create')
  @ApiOperation({ summary: 'Create a Stripe checkout session' })
  async createCheckoutSession(
    @Body() dto: {
      items: Array<{ name: string; amount: number; currency: string; quantity: number }>;
      successUrl: string;
      cancelUrl: string;
      patronId: string;
      fineId?: string;
      libraryId: string;
    }
  ) {
    return this.stripeService.createCheckoutSession({
      lineItems: dto.items.map((item) => ({
        priceData: {
          currency: item.currency,
          unitAmount: item.amount,
          productData: { name: item.name }
        },
        quantity: item.quantity
      })),
      successUrl: dto.successUrl,
      cancelUrl: dto.cancelUrl,
      metadata: {
        patronId: dto.patronId,
        fineId: dto.fineId ?? '',
        libraryId: dto.libraryId
      }
    });
  }

  @Post('stripe/webhook')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Stripe webhook endpoint' })
  async handleWebhook(@Req() request: Request) {
    const signature = request.headers['stripe-signature'] as string;
    if (!signature) {
      return { error: 'Missing stripe-signature header' };
    }

    const event = this.stripeService.constructWebhookEvent(
      request.body as Buffer,
      signature
    );

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as { metadata?: Record<string, string>; amount_total?: number; currency?: string };
      if (session.metadata?.patronId && session.metadata?.libraryId) {
        await this.paymentsService.createPayment(
          {
            patronId: session.metadata.patronId,
            libraryId: session.metadata.libraryId,
            fineId: session.metadata.fineId || undefined,
            amount: (session.amount_total ?? 0) / 100,
            method: 'CARD',
            transactionReference: event.id
          },
          'system'
        );
      }
    }

    return { received: true };
  }

  @Get()
  @RequirePermissions('fines:read')
  @ApiOperation({ summary: 'List payments' })
  async list(
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
    @Query('patronId') patronId?: string,
    @Query('status') status?: string
  ) {
    return this.paymentsService.list({ page: page ? Number(page) : 1, pageSize: pageSize ? Number(pageSize) : 20, patronId, status });
  }

  @Get(':id')
  @RequirePermissions('fines:read')
  @ApiOperation({ summary: 'Get payment by ID' })
  async findOne(@Param('id') id: string) {
    return this.paymentsService.findById(id);
  }
}
