/**
 * Razorpay Webhook Handler
 *
 * Receives payment events from Razorpay, verifies the signature,
 * and marks the matching Supabase order as paid.
 *
 * Events handled: payment.captured, order.paid
 *
 * Environment variables required:
 *   RAZORPAY_WEBHOOK_SECRET  – the secret you set in the Razorpay dashboard
 *   SUPABASE_URL             – same value as VITE_SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY – from Supabase dashboard → Project Settings → API
 */

export const config = {runtime: 'edge'};

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== 'POST') {
    return new Response('Method not allowed', {status: 405});
  }

  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!webhookSecret) {
    console.error('RAZORPAY_WEBHOOK_SECRET is not set');
    return new Response('Webhook not configured', {status: 500});
  }

  // Read raw body BEFORE parsing — signature is computed on raw bytes
  const rawBody = await request.text();
  const receivedSignature = request.headers.get('x-razorpay-signature') ?? '';

  const isValid = await verifyWebhookSignature(rawBody, webhookSecret, receivedSignature);
  if (!isValid) {
    console.warn('Invalid Razorpay webhook signature');
    return new Response('Invalid signature', {status: 400});
  }

  let event: RazorpayWebhookEvent;
  try {
    event = JSON.parse(rawBody) as RazorpayWebhookEvent;
  } catch {
    return new Response('Invalid JSON', {status: 400});
  }

  console.info('Razorpay webhook received:', event.event);

  // Only act on payment capture / order paid events
  if (event.event === 'payment.captured' || event.event === 'order.paid') {
    const paymentEntity = event.payload?.payment?.entity;
    const razorpayPaymentId = paymentEntity?.id;

    if (razorpayPaymentId && supabaseUrl && supabaseServiceKey) {
      await markOrderAsPaid(supabaseUrl, supabaseServiceKey, razorpayPaymentId);
    }
  }

  // Always return 200 quickly so Razorpay doesn't retry
  return new Response(JSON.stringify({received: true}), {
    status: 200,
    headers: {'Content-Type': 'application/json'},
  });
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

async function verifyWebhookSignature(
  rawBody: string,
  secret: string,
  receivedSignature: string,
): Promise<boolean> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    {name: 'HMAC', hash: 'SHA-256'},
    false,
    ['sign'],
  );
  const signatureBuffer = await crypto.subtle.sign('HMAC', key, encoder.encode(rawBody));
  const computedSignature = Array.from(new Uint8Array(signatureBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return computedSignature === receivedSignature;
}

async function markOrderAsPaid(
  supabaseUrl: string,
  serviceKey: string,
  razorpayPaymentId: string,
): Promise<void> {
  // Orders have the Razorpay payment ID stored in the notes field
  // Format: "Razorpay: pay_xxxxxxxxxx"
  // We search for any order whose notes contains this payment ID
  const searchTerm = `Razorpay: ${razorpayPaymentId}`;

  const response = await fetch(
    `${supabaseUrl}/rest/v1/orders?notes=ilike.*${encodeURIComponent(searchTerm)}*&select=id,payment_status`,
    {
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        'Content-Type': 'application/json',
      },
    },
  );

  if (!response.ok) {
    console.error('Supabase order lookup failed:', await response.text());
    return;
  }

  const orders = (await response.json()) as {id: string; payment_status: string}[];

  if (orders.length === 0) {
    console.warn('No Supabase order found for Razorpay payment:', razorpayPaymentId);
    return;
  }

  const order = orders[0];
  if (order.payment_status === 'paid') {
    console.info('Order already marked as paid:', order.id);
    return;
  }

  const updateResponse = await fetch(
    `${supabaseUrl}/rest/v1/orders?id=eq.${order.id}`,
    {
      method: 'PATCH',
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({payment_status: 'paid'}),
    },
  );

  if (updateResponse.ok) {
    console.info('Marked order as paid:', order.id, '— Razorpay:', razorpayPaymentId);
  } else {
    console.error('Failed to update order payment_status:', await updateResponse.text());
  }
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface RazorpayWebhookEvent {
  event: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
        amount?: number;
        status?: string;
      };
    };
    order?: {
      entity?: {
        id?: string;
        status?: string;
      };
    };
  };
}
