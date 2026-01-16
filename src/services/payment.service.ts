import Stripe from 'stripe';
import PaymentGateway from '../models/PaymentGateway';
import Order from '../models/Order';

export interface PaymentConfig {
  secretKey: string;
  publishableKey?: string;
  isTestMode?: boolean;
}

export class PaymentService {
  private stripe: Stripe | null = null;
  private config: PaymentConfig | null = null;

  async initialize(gatewayId: number, accountId: number): Promise<void> {
    // In a real implementation, fetch gateway config from database
    // For now, use environment variables
    const secretKey = process.env.STRIPE_SECRET_KEY || '';
    
    if (secretKey) {
      this.stripe = new Stripe(secretKey, {
        apiVersion: '2024-06-20' as Stripe.LatestApiVersion
      });
      this.config = {
        secretKey,
        publishableKey: process.env.STRIPE_PUBLISHABLE_KEY,
        isTestMode: process.env.STRIPE_TEST_MODE === 'true'
      };
    }
  }

  async processPayment(
    amount: number,
    currency: string,
    paymentMethodId: string,
    description: string,
    metadata?: Record<string, string>
  ): Promise<{ success: boolean; transactionId?: string; error?: string }> {
    if (!this.stripe) {
      throw new Error('Payment gateway not initialized');
    }

    try {
      const paymentIntent = await this.stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency: currency.toLowerCase(),
        payment_method: paymentMethodId,
        confirm: true,
        description,
        metadata
      });

      return {
        success: paymentIntent.status === 'succeeded',
        transactionId: paymentIntent.id
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  async refundPayment(
    transactionId: string,
    amount?: number
  ): Promise<{ success: boolean; refundId?: string; error?: string }> {
    if (!this.stripe) {
      throw new Error('Payment gateway not initialized');
    }

    try {
      const refundParams: Stripe.RefundCreateParams = {
        payment_intent: transactionId
      };

      if (amount) {
        refundParams.amount = Math.round(amount * 100);
      }

      const refund = await this.stripe.refunds.create(refundParams);

      return {
        success: refund.status === 'succeeded' || refund.status === 'pending',
        refundId: refund.id
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  async createPaymentIntent(
    amount: number,
    currency: string,
    metadata?: Record<string, string>
  ): Promise<{ clientSecret: string; paymentIntentId: string }> {
    if (!this.stripe) {
      throw new Error('Payment gateway not initialized');
    }

    const paymentIntent = await this.stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency: currency.toLowerCase(),
      metadata
    });

    return {
      clientSecret: paymentIntent.client_secret!,
      paymentIntentId: paymentIntent.id
    };
  }
}

export default new PaymentService();