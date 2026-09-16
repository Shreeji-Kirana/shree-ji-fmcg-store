import {createHmac, timingSafeEqual} from 'node:crypto';
import type {IncomingMessage, ServerResponse} from 'node:http';

/**
 * SITE DISABLED: PAYMENT PENDING TO ACELINK SOFTWARE SOLUTIONS PVT LTD.
 *
 * This endpoint short-circuits with HTTP 503 before doing any work.
 * To restore it, set SITE_DISABLED to false (or restore this file from
 * git history) and redeploy.
 */
const SITE_DISABLED = true;
const SITE_DISABLED_MESSAGE = 'PAYMENT PENDING TO ACELINK SOFTWARE SOLUTIONS PVT LTD';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (SITE_DISABLED) {
    res.writeHead(503, {'Content-Type': 'application/json', 'Retry-After': '86400'});
    res.end(JSON.stringify({error: 'Service unavailable', message: SITE_DISABLED_MESSAGE}));
    return;
  }

  if (req.method !== 'POST') {
    res.writeHead(405);
    res.end('Method not allowed');
    return;
  }

  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!webhookSecret) {
    console.error('RAZORPAY_WEBHOOK_SECRET is not set');
    res.writeHead(500);
    res.end('Webhook not configured');
    return;
  }

  // Read raw body BEFORE parsing — signature is computed on raw bytes
  const rawBody = await readRawBody(req);
  const receivedSignature = (req.headers['x-razorpay-signature'] as string) ?? '';

  const computedSignature = createHmac('sha256', webhookSecret).update(rawBody).digest('hex');
  const isValid = timingSafeEqual(Buffer.from(computedSignature, 'hex'), Buffer.from(receivedSignature, 'hex'));

  if (!isValid) {
    console.warn('Invalid Razorpay webhook signature');
    res.writeHead(400);
    res.end('Invalid signature');
    return;
  }

  let event: RazorpayWebhookEvent;
  try {
    event = JSON.parse(rawBody) as RazorpayWebhookEvent;
  } catch {
    res.writeHead(400);
    res.end('Invalid JSON');
    return;
  }

  console.info('Razorpay webhook received:', event.event);

  if (event.event === 'payment.captured' || event.event === 'order.paid') {
    const paymentEntity = event.payload?.payment?.entity;
    const razorpayPaymentId = paymentEntity?.id;

    if (razorpayPaymentId && supabaseUrl && supabaseServiceKey) {
      await markOrderAsPaid(supabaseUrl, supabaseServiceKey, razorpayPaymentId);
    }
  }

  // Always 200 quickly so Razorpay doesn't retry
  res.writeHead(200, {'Content-Type': 'application/json'});
  res.end(JSON.stringify({received: true}));
}

async function markOrderAsPaid(supabaseUrl: string, serviceKey: string, razorpayPaymentId: string) {
  const searchTerm = `Razorpay: ${razorpayPaymentId}`;
  const headers = {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    'Content-Type': 'application/json',
  };

  const lookupRes = await fetch(
    `${supabaseUrl}/rest/v1/orders?notes=ilike.*${encodeURIComponent(searchTerm)}*&select=id,payment_status`,
    {headers},
  );

  if (!lookupRes.ok) {
    console.error('Supabase order lookup failed:', await lookupRes.text());
    return;
  }

  const orders = (await lookupRes.json()) as {id: string; payment_status: string}[];
  if (orders.length === 0) {
    console.warn('No Supabase order found for Razorpay payment:', razorpayPaymentId);
    return;
  }

  const order = orders[0];
  if (order.payment_status === 'paid') {
    return;
  }

  const updateRes = await fetch(`${supabaseUrl}/rest/v1/orders?id=eq.${order.id}`, {
    method: 'PATCH',
    headers: {...headers, Prefer: 'return=minimal'},
    body: JSON.stringify({payment_status: 'paid'}),
  });

  if (updateRes.ok) {
    console.info('Marked order as paid:', order.id, '| Razorpay:', razorpayPaymentId);
  } else {
    console.error('Failed to update payment_status:', await updateRes.text());
  }
}

function readRawBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk: Buffer) => {
      data += chunk.toString();
    });
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}

interface RazorpayWebhookEvent {
  event: string;
  payload?: {
    payment?: {entity?: {id?: string; order_id?: string; amount?: number; status?: string}};
    order?: {entity?: {id?: string; status?: string}};
  };
}
