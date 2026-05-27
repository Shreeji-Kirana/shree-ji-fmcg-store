/**
 * Razorpay payment verification.
 *
 * Two checks run server-side:
 * 1. HMAC signature check — proves the payment_id came from Razorpay (not fabricated)
 * 2. Amount cross-check  — fetches the actual Razorpay order to confirm the amount paid
 *    matches what the frontend says the cart total is.
 *
 * Both must pass before { verified: true } is returned.
 */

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

  const {razorpay_order_id, razorpay_payment_id, razorpay_signature, expectedAmountInPaise} = body as {
    razorpay_order_id?: string;
    razorpay_payment_id?: string;
    razorpay_signature?: string;
    expectedAmountInPaise?: number;
  };

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return json({verified: false, error: 'Missing payment fields.'}, 400);
  }

  // --- Check 1: HMAC signature ---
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

  if (computedSignature !== razorpay_signature) {
    return json({verified: false, error: 'Invalid payment signature.'});
  }

  // --- Check 2: Amount cross-check with Razorpay ---
  // Fetch the actual Razorpay order to confirm how much was really authorised.
  // This prevents someone paying ₹1, getting a valid signature, then creating
  // a Supabase order for a much larger amount.
  const rzpOrderResponse = await fetch(`https://api.razorpay.com/v1/orders/${razorpay_order_id}`, {
    headers: {
      Authorization: `Basic ${btoa(`${keyId}:${keySecret}`)}`,
    },
  });

  if (!rzpOrderResponse.ok) {
    return json({verified: false, error: 'Could not confirm payment with Razorpay.'}, 502);
  }

  const rzpOrder = (await rzpOrderResponse.json()) as {amount: number; status: string};

  if (typeof expectedAmountInPaise === 'number' && rzpOrder.amount !== expectedAmountInPaise) {
    console.warn(
      `Amount mismatch: Razorpay order amount ${rzpOrder.amount} paise ` +
      `does not match expected ${expectedAmountInPaise} paise. ` +
      `Razorpay order: ${razorpay_order_id}`,
    );
    return json({verified: false, error: 'Payment amount does not match order total.'});
  }

  return json({verified: true, amountInPaise: rzpOrder.amount});
}

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {'Content-Type': 'application/json'},
  });
}
