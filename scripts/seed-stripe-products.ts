import Stripe from 'stripe';

async function getCredentials() {
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = process.env.REPL_IDENTITY
    ? 'repl ' + process.env.REPL_IDENTITY
    : process.env.WEB_REPL_RENEWAL
      ? 'depl ' + process.env.WEB_REPL_RENEWAL
      : null;

  if (!xReplitToken) {
    throw new Error('X_REPLIT_TOKEN not found');
  }

  const connectorName = 'stripe';
  const isProduction = process.env.REPLIT_DEPLOYMENT === '1';
  const targetEnvironment = isProduction ? 'production' : 'development';

  const url = new URL(`https://${hostname}/api/v2/connection`);
  url.searchParams.set('include_secrets', 'true');
  url.searchParams.set('connector_names', connectorName);
  url.searchParams.set('environment', targetEnvironment);

  const response = await fetch(url.toString(), {
    headers: {
      'Accept': 'application/json',
      'X_REPLIT_TOKEN': xReplitToken
    }
  });

  const data = await response.json();
  const connectionSettings = data.items?.[0];

  if (!connectionSettings || !connectionSettings.settings.secret) {
    throw new Error(`Stripe ${targetEnvironment} connection not found`);
  }

  return connectionSettings.settings.secret;
}

async function seedProducts() {
  const secretKey = await getCredentials();
  const stripe = new Stripe(secretKey, {
    apiVersion: '2025-11-17.clover',
  });

  console.log('Creating subscription products in Stripe...\n');

  const plans = [
    {
      name: 'Basic Plan',
      description: 'Perfect for new sellers. List up to 50 products with 10% commission.',
      tier: 'basic',
      price: 999,
      features: ['List up to 50 products', 'Priority support', '10% commission', 'Basic analytics'],
    },
    {
      name: 'Pro Plan',
      description: 'For growing sellers. List up to 200 products with 8% commission.',
      tier: 'pro',
      price: 2999,
      features: ['List up to 200 products', 'Premium support', '8% commission', 'Advanced analytics', 'Featured listings'],
    },
    {
      name: 'Premium Plan',
      description: 'For established sellers. Unlimited products with only 5% commission.',
      tier: 'premium',
      price: 7999,
      features: ['Unlimited products', 'Dedicated support', '5% commission', 'Full analytics suite', 'Priority featured listings', 'Custom storefront'],
    },
  ];

  for (const plan of plans) {
    try {
      const existingProducts = await stripe.products.search({
        query: `name:'${plan.name}'`,
      });

      if (existingProducts.data.length > 0) {
        console.log(`${plan.name} already exists, skipping...`);
        continue;
      }

      const product = await stripe.products.create({
        name: plan.name,
        description: plan.description,
        metadata: {
          tier: plan.tier,
          features: JSON.stringify(plan.features),
        },
      });

      const price = await stripe.prices.create({
        product: product.id,
        unit_amount: plan.price,
        currency: 'usd',
        recurring: { interval: 'month' },
      });

      console.log(`Created: ${plan.name}`);
      console.log(`  Product ID: ${product.id}`);
      console.log(`  Price ID: ${price.id}`);
      console.log(`  Amount: $${plan.price / 100}/month\n`);
    } catch (error) {
      console.error(`Error creating ${plan.name}:`, error);
    }
  }

  console.log('Done! Products will sync to database via webhooks.');
}

seedProducts().catch(console.error);
