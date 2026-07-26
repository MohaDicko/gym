import { Controller, Post, Body, Req, Headers, UseGuards, RawBodyRequest } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Request } from 'express';

class CreateCheckoutDto {
  plan!: string;
}

@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('create-checkout-session')
  @UseGuards(JwtAuthGuard)
  async createCheckoutSession(@Req() req: Request, @Body() body: CreateCheckoutDto) {
    const userId = (req as any).user?.userId;
    const frontendUrl = req.headers.origin || 'http://localhost:3000';
    return this.paymentsService.createCheckoutSession(userId, body.plan, frontendUrl);
  }

  @Post('create-portal-session')
  @UseGuards(JwtAuthGuard)
  async createPortalSession(@Req() req: Request) {
    const userId = (req as any).user?.userId;
    const frontendUrl = req.headers.origin || 'http://localhost:3000';
    return this.paymentsService.createCustomerPortalSession(userId, frontendUrl);
  }

  @Post('webhook')
  async handleWebhook(
    @Req() req: RawBodyRequest<Request>,
    @Headers('stripe-signature') signature: string,
  ) {
    const rawBody = req.rawBody || req.body;
    await this.paymentsService.handleWebhook(rawBody, signature);
    return { received: true };
  }
}
