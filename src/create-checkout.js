export async function createCheckout(request, env, ctx) {
  // Define CORS headers
  const corsHeaders = {
    'Access-Control-Allow-Origin': 'https://paintguard.uk',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };

  // Handle CORS preflight (OPTIONS request)
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    // Only allow POST requests
    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'Method not allowed' }), {
        status: 405,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      });
    }

    // Parse the request body
    const { priceId, quantity } = await request.json();

    // Validate priceId
    if (!priceId) {
      return new Response(JSON.stringify({ error: 'Missing priceId' }), {
        status: 400,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      });
    }

    // Validate quantity
    if (!quantity || isNaN(quantity) || parseInt(quantity) < 1) {
      return new Response(JSON.stringify({ error: 'Invalid or missing quantity' }), {
        status: 400,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      });
    }

    const quantityInt = parseInt(quantity, 10);

    // Create Stripe Checkout Session using fetch
    const body = new URLSearchParams({
      'payment_method_types[]': 'card',
      'mode': 'payment',
      'line_items[0][price]': priceId,
      'line_items[0][quantity]': quantityInt,
      'success_url': 'https://paintguard.uk/success.html',
      'cancel_url': 'https://paintguard.uk/cancel.html',
      'billing_address_collection': 'required',
      'metadata[source]': 'netlify-stripe-checkout',
    });

    const response = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${env.STRIPE_SECRET_KEY}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: body.toString(),
    });

    if (!response.ok) {
      throw new Error('Failed to create Stripe Checkout Session');
    }

    const session = await response.json();

    return new Response(JSON.stringify({ url: session.url }), {
      status: 200,
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json',
      },
    });
  } catch (error) {
    console.error('Stripe error:', error.message);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json',
      },
    });
  }
}