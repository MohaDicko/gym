import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { PrismaService } from '../prisma.service';

@Injectable()
export class PaymentsService {
  private stripe: Stripe;

  constructor(
    private configService: ConfigService,
    private prisma: PrismaService,
  ) {
    const secretKey = this.configService.get<string>('STRIPE_SECRET_KEY') || 'sk_test_placeholder';
    this.stripe = new Stripe(secretKey, {
      apiVersion: '2026-06-24.dahlia',
    });
  }

  async createCheckoutSession(userId: string, plan: string, frontendUrl: string) {
    const prices: Record<string, number> = {
      BASIC: 2900,   // 29.00 EUR
      PREMIUM: 5900, // 59.00 EUR
      VIP: 9900,     // 99.00 EUR
    };
    
    const amount = prices[plan] ?? prices['BASIC'];

    try {
      const session = await this.stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: 'eur',
              product_data: {
                name: `Abonnement ${plan}`,
                description: `Accès au gym en tant que membre ${plan}`,
              },
              unit_amount: amount,
            },
            quantity: 1,
          },
        ],
        mode: 'subscription', // Mode abonnement mensuel récurrent
        success_url: `${frontendUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${frontendUrl}/cancel`,
        metadata: {
          userId,
          plan,
        },
      });

      return { url: session.url };
    } catch (error: any) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async handleWebhook(body: any, signature: string) {
    const webhookSecret = this.configService.get<string>('STRIPE_WEBHOOK_SECRET');
    let event: Stripe.Event;

    try {
      if (webhookSecret) {
        // If a real secret is provided, verify signature
        event = this.stripe.webhooks.constructEvent(body, signature, webhookSecret);
      } else {
        // Bypass signature verification if no secret is set (for local testing without CLI)
        event = body;
      }
    } catch (err: any) {
      throw new Error(`Webhook Error: ${err.message}`);
    }

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;
      const userId = session.metadata?.userId;
      const plan = session.metadata?.plan;
      const customerId = session.customer as string;

      if (userId && plan) {
        // Enregistrer le client Stripe dans la base de données
        if (customerId) {
          await this.prisma.user.update({
            where: { id: userId },
            data: { stripeCustomerId: customerId },
          });
        }
        
        // La création de la Membership sera gérée par 'customer.subscription.created'
        // ou on peut l'initialiser ici en attendant le webhook de souscription.
        const existing = await this.prisma.membership.findFirst({
          where: { userId },
        });

        const startDate = new Date();
        const endDate = new Date();
        endDate.setMonth(endDate.getMonth() + 1);

        if (existing) {
          await this.prisma.membership.update({
            where: { id: existing.id },
            data: { plan, isActive: true, startDate, endDate },
          });
        } else {
          await this.prisma.membership.create({
            data: { userId, plan, isActive: true, startDate, endDate },
          });
        }
      }
    }

    // Gestion de l'annulation, mise en pause ou échec de paiement de l'abonnement
    if (event.type === 'customer.subscription.deleted' || event.type === 'customer.subscription.paused') {
      const subscription = event.data.object as Stripe.Subscription;
      const customerId = subscription.customer as string;

      const user = await this.prisma.user.findFirst({
        where: { stripeCustomerId: customerId }
      });

      if (user) {
        // Désactiver l'abonnement en base de données
        const membership = await this.prisma.membership.findFirst({
          where: { userId: user.id }
        });

        if (membership) {
          await this.prisma.membership.update({
            where: { id: membership.id },
            data: { isActive: false },
          });
        }
      }
    }

    // Gestion du renouvellement réussi de l'abonnement
    if (event.type === 'customer.subscription.updated') {
      const subscription = event.data.object as Stripe.Subscription;
      const customerId = subscription.customer as string;
      const status = subscription.status;

      const user = await this.prisma.user.findFirst({
        where: { stripeCustomerId: customerId }
      });

      if (user && status === 'active') {
        const membership = await this.prisma.membership.findFirst({
          where: { userId: user.id }
        });

        if (membership) {
          const periodEnd =
            subscription.items?.data?.[0]?.current_period_end ??
            (subscription as any).current_period_end ??
            Math.floor(Date.now() / 1000) + 30 * 24 * 60 * 60;
          const endDate = new Date(periodEnd * 1000);
          await this.prisma.membership.update({
            where: { id: membership.id },
            data: { isActive: true, endDate },
          });
        }
      }
    }
  }

  async createCustomerPortalSession(userId: string, frontendUrl: string) {
    try {
      // Récupérer l'utilisateur pour avoir son stripeCustomerId
      const user = await this.prisma.user.findUnique({ where: { id: userId } });
      
      if (!user || !user.stripeCustomerId) {
        // Fallback si pas de client Stripe associé (pour les tests sans vraies clés)
        const mockPortalUrl = `${frontendUrl}/dashboard/memberships?portal=demo`;
        return { url: mockPortalUrl };
      }
      
      // Code de production :
      const session = await this.stripe.billingPortal.sessions.create({
        customer: user.stripeCustomerId,
        return_url: `${frontendUrl}/dashboard/memberships`,
      });
      
      return { url: session.url };
    } catch (error: any) {
      throw new InternalServerErrorException(error.message);
    }
  }
}
