import Stripe from 'stripe';
import { config } from '../config.js';

const createStripeClient = () => {
  if (!config.PAYMENT_PROVIDER || config.PAYMENT_PROVIDER !== 'stripe') return null;
  if (!config.STRIPE_SECRET_KEY) return null;
  return new Stripe(config.STRIPE_SECRET_KEY, { apiVersion: '2022-11-15' });
};

const stripe = createStripeClient();

export const createPaymentLink = async (product, buyer) => {
  if (config.PAYMENT_PROVIDER === 'stripe') {
    if (!stripe) {
      throw new Error('Stripe não está configurado. Defina STRIPE_SECRET_KEY no .env');
    }

    const successUrl = config.STRIPE_SUCCESS_URL || `${config.APP_URL}/success`;
    const cancelUrl = config.STRIPE_CANCEL_URL || `${config.APP_URL}/cancel`;

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: product.name,
              description: product.description,
            },
            unit_amount: Number(product.price) * 100,
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${successUrl}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: cancelUrl,
      metadata: {
        product_id: product.id,
        buyer_id: buyer.id,
      },
    });

    return session.url;
  }

  const base = config.APP_URL || 'https://example.com';
  const url = new URL(`${base.replace(/\/$/, '')}/checkout`);
  url.searchParams.set('product', product.name);
  url.searchParams.set('user', buyer.id);
  return url.toString();
};
