javascript
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { amount, currency = 'usd', description = 'HoldLink Deposit' } = req.body || {};
    const numericAmount = Number(amount);

    if (!numericAmount || numericAmount < 50) {
      return res.status(400).json({ error: 'Amount must be at least 50 cents.' });
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(numericAmount),
      currency,
      description,
      automatic_payment_methods: { enabled: true },
    });

    return res.status(200).json({ clientSecret: paymentIntent.client_secret });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
