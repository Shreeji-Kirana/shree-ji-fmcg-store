import {createHmac} from 'node:crypto';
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
    res.writeHead(405, {'Content-Type': 'application/json'});
    res.end(JSON.stringify({error: 'Method not allowed'}));
    return;
  }

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keySecret || !keyId) {
    res.writeHead(500, {'Content-Type': 'application/json'});
    res.end(JSON.stringify({error: 'Payment service is not configured.'}));
    return;
  }

  let body: Record<string, unknown>;
  try {
    body = await readJson(req);
  } catch {
    res.writeHead(400, {'Content-Type': 'application/json'});
    res.end(JSON.stringify({error: 'Invalid request body.'}));
    return;
  }

  const {razorpay_order_id, razorpay_payment_id, razorpay_signature, expectedAmountInPaise} = body as {
    razorpay_order_id?: string;
    razorpay_payment_id?: string;
    razorpay_signature?: string;
    expectedAmountInPaise?: number;
  };

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    res.writeHead(400, {'Content-Type': 'application/json'});
    res.end(JSON.stringify({verified: false, error: 'Missing payment fields.'}));
    return;
  }

  // --- Check 1: HMAC signature ---
  const message = `${razorpay_order_id}|${razorpay_payment_id}`;
  const computedSignature = createHmac('sha256', keySecret).update(message).digest('hex');

  if (computedSignature !== razorpay_signature) {
    res.writeHead(200, {'Content-Type': 'application/json'});
    res.end(JSON.stringify({verified: false, error: 'Invalid payment signature.'}));
    return;
  }

  // --- Check 2: Amount cross-check ---
  // Fetch the actual Razorpay order to confirm how much was really authorised.
  const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
  const rzpOrderRes = await fetch(`https://api.razorpay.com/v1/orders/${razorpay_order_id}`, {
    headers: {Authorization: `Basic ${auth}`},
  });

  if (!rzpOrderRes.ok) {
    res.writeHead(502, {'Content-Type': 'application/json'});
    res.end(JSON.stringify({verified: false, error: 'Could not confirm payment with Razorpay.'}));
    return;
  }

  const rzpOrder = (await rzpOrderRes.json()) as {amount: number; status: string};

  if (typeof expectedAmountInPaise === 'number' && rzpOrder.amount !== expectedAmountInPaise) {
    console.warn(
      `Amount mismatch: Razorpay order ${rzpOrder.amount} paise ≠ expected ${expectedAmountInPaise} paise. ` +
      `Razorpay order: ${razorpay_order_id}`,
    );
    res.writeHead(200, {'Content-Type': 'application/json'});
    res.end(JSON.stringify({verified: false, error: 'Payment amount does not match order total.'}));
    return;
  }

  res.writeHead(200, {'Content-Type': 'application/json'});
  res.end(JSON.stringify({verified: true, amountInPaise: rzpOrder.amount}));
}

function readJson(req: IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk: Buffer) => {
      data += chunk.toString();
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(data) as Record<string, unknown>);
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}
