export async function getPrices(request, env, ctx) {
  // Define CORS headers
  const corsHeaders = {
    'Access-Control-Allow-Origin': 'https://paintguard.uk',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Cache-Control': 'no-store', // Prevent caching
  };

  // Handle CORS preflight (OPTIONS request)
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    // Only allow GET requests
    if (request.method !== 'GET') {
      return new Response(JSON.stringify({ error: 'Method not allowed' }), {
        status: 405,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      });
    }

    // Define the lookup keys for your products
    const lookupKeys = ['yellowPaintGuard', 'bluePaintGuard'];

    // Fetch prices from Stripe API directly using fetch
    const searchParams = new URLSearchParams();
    lookupKeys.forEach(key => searchParams.append('lookup_keys[]', key));
    searchParams.append('expand[]', 'data.product');

    const response = await fetch('https://api.stripe.com/v1/prices?' + searchParams.toString(), {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${env.STRIPE_SECRET_KEY}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch prices from Stripe');
    }

    const prices = await response.json();

    // Format the response to include price and product details
    const priceData = prices.data.map(price => ({
      price_id: price.id,
      lookup_key: price.lookup_key,
      product_id: price.product.id,
      product_name: price.product.name,
      amount: price.unit_amount / 100,
      currency: price.currency,
    }));

    return new Response(JSON.stringify(priceData), {
      status: 200,
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json',
      },
    });
  } catch (error) {
    console.error('Error fetching prices:', error);
    return new Response(JSON.stringify({ error: 'Failed to fetch prices' }), {
      status: 500,
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json',
      },
    });
  }
}