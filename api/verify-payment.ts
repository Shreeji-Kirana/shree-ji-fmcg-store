export const config = {runtime: 'edge'};

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== 'POST') {
    return new Response('Method not allowed', {status: 405});
  }

  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keySecret) {
    return json({error: 'Payment service is not configured.'}, 500);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({error: 'Invalid request body.'}, 400);
  }

  const {razorpay_order_id, razorpay_payment_id, razorpay_signature} = body as {
    razorpay_order_id?: string;
    razorpay_payment_id?: string;
    razorpay_signature?: string;
  };

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return json({verified: false, error: 'Missing payment fields.'}, 400);
  }

  const message = `${razorpay_order_id}|${razorpay_payment_id}`;
  const encoder = new TextEncoder();

  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(keySecret),
    {name: 'HMAC', hash: 'SHA-256'},
    false,
    ['sign'],
  );

  const signatureBuffer = await crypto.subtle.sign('HMAC', key, encoder.encode(message));
  const computedSignature = Array.from(new Uint8Array(signatureBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

  const verified = computedSignature === razorpay_signature;
  return json({verified});
}

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {'Content-Type': 'application/json'},
  });
}
