import type {IncomingMessage, ServerResponse} from 'node:http';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  console.log('[create-razorpay-order] method:', req.method);

  if (req.method !== 'POST') {
    res.writeHead(405, {'Content-Type': 'application/json'});
    res.end(JSON.stringify({error: 'Method not allowed'}));
    return;
  }

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  console.log('[create-razorpay-order] env check — keyId present:', !!keyId, '| keySecret present:', !!keySecret);

  if (!keyId || !keySecret) {
    console.error('[create-razorpay-order] Missing env vars. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env.local');
    res.writeHead(500, {'Content-Type': 'application/json'});
    res.end(JSON.stringify({error: 'Payment service is not configured.'}));
    return;
  }

  let body: {amount?: number; currency?: string};
  try {
    body = await readJson(req);
    console.log('[create-razorpay-order] body:', body);
  } catch (err) {
    console.error('[create-razorpay-order] Failed to parse body:', err);
    res.writeHead(400, {'Content-Type': 'application/json'});
    res.end(JSON.stringify({error: 'Invalid request body.'}));
    return;
  }

  const {amount, currency = 'INR'} = body;

  if (!amount || typeof amount !== 'number' || amount <= 0) {
    console.error('[create-razorpay-order] Invalid amount:', amount);
    res.writeHead(400, {'Content-Type': 'application/json'});
    res.end(JSON.stringify({error: 'Invalid amount.'}));
    return;
  }

  const receipt = `rcpt_${Date.now()}`;
  const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');

  console.log('[create-razorpay-order] calling Razorpay API — amount:', amount, currency);

  const razorpayRes = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({amount, currency, receipt}),
  });

  const razorpayData = await razorpayRes.json();
  console.log('[create-razorpay-order] Razorpay response status:', razorpayRes.status, '| body:', JSON.stringify(razorpayData));

  if (!razorpayRes.ok) {
    res.writeHead(502, {'Content-Type': 'application/json'});
    res.end(JSON.stringify({error: 'Could not create payment order. Please try again.'}));
    return;
  }

  const order = razorpayData as {id: string};
  console.log('[create-razorpay-order] success — order id:', order.id);
  res.writeHead(200, {'Content-Type': 'application/json'});
  res.end(JSON.stringify({id: order.id}));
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
