export const config = {runtime: 'edge'};

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== 'POST') {
    return new Response('Method not allowed', {status: 405});
  }

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    return json({error: 'Payment service is not configured.'}, 500);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({error: 'Invalid request body.'}, 400);
  }

  const {amount, currency = 'INR'} = body as {amount?: number; currency?: string};

  if (!amount || typeof amount !== 'number' || amount <= 0) {
    return json({error: 'Invalid amount.'}, 400);
  }

  const receipt = `rcpt_${Date.now()}`;
  const auth = btoa(`${keyId}:${keySecret}`);

  const razorpayResponse = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({amount, currency, receipt}),
  });

  if (!razorpayResponse.ok) {
    return json({error: 'Could not create payment order. Please try again.'}, 502);
  }

  const order = (await razorpayResponse.json()) as {id: string};
  return json({id: order.id});
}

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {'Content-Type': 'application/json'},
  });
}
