// @ts-nocheck — Deno runtime file; excluded from the Vite/Node tsconfig.
// VS Code: install the "Deno" extension (denoland.vscode-deno) for proper type support here.
/**
 * send-whatsapp-order-confirmation
 *
 * Sends a WhatsApp order confirmation to the customer.
 *
 * Two modes (controlled by META_MESSAGE_MODE secret):
 *   "text"     – free-form text. Works only within a 24-hour customer-initiated
 *                session window. Use for testing before template is approved.
 *   "template" – approved Meta template. Use in production. (default)
 *
 * Secrets required:
 *   META_PHONE_NUMBER_ID   – WhatsApp Business phone number ID
 *   META_WHATSAPP_TOKEN    – Permanent system user access token
 *   META_MESSAGE_MODE      – "text" | "template"  (default: "template")
 *   META_TEMPLATE_NAME     – Approved template name (default: "order_confirmation")
 *   META_TEMPLATE_LANG     – Template language code  (default: "en")
 */

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface OrderConfirmationPayload {
  phone: string;
  customerName: string;   // template {{1}}
  orderId: string;        // template {{2}}
  total: number;          // template {{3}}
  paymentMethod: string;  // template {{4}}
  address: string;        // template {{5}}
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return respond('ok', 200);
  }

  try {
    const phoneNumberId = Deno.env.get('META_PHONE_NUMBER_ID');
    const accessToken   = Deno.env.get('META_WHATSAPP_TOKEN');
    const messageMode   = Deno.env.get('META_MESSAGE_MODE') ?? 'template';
    const templateName  = Deno.env.get('META_TEMPLATE_NAME') ?? 'order_confirmation';
    const templateLang  = Deno.env.get('META_TEMPLATE_LANG') ?? 'en';

    if (!phoneNumberId || !accessToken) {
      console.error('WhatsApp not configured: META_PHONE_NUMBER_ID or META_WHATSAPP_TOKEN missing');
      return respond({error: 'WhatsApp service is not configured.'}, 500);
    }

    const payload = (await req.json()) as Partial<OrderConfirmationPayload>;
    const {phone, customerName, orderId, total, paymentMethod, address} = payload;

    if (!phone || !customerName || !orderId || total == null || !paymentMethod || !address) {
      return respond({error: 'Missing required fields.'}, 400);
    }

    console.info(`Sending WhatsApp (mode: ${messageMode}) to ${phone} for order ${orderId}`);

    let messageBody: unknown;

    if (messageMode === 'text') {
      // ── FREE-FORM TEXT (testing only) ──────────────────────────────────────
      // Requires a 24-hour customer-initiated session window.
      // The customer must have messaged your WhatsApp Business number first.
      const text =
        `Hello ${customerName}! 🙏\n\n` +
        `✅ Your order has been confirmed at ShreeJi FMCG Store!\n\n` +
        `🆔 Order ID: ${orderId}\n` +
        `💰 Total: ₹${total}\n` +
        `💳 Payment: ${paymentMethod}\n` +
        `📍 Delivering to: ${address}\n\n` +
        `Your order will be delivered soon. Thank you for shopping with us!\n` +
        `For help call 7999016669.\n\n` +
        `— ShreeJi FMCG, Mandsaur`;

      messageBody = {
        messaging_product: 'whatsapp',
        to: phone,
        type: 'text',
        text: {preview_url: false, body: text},
      };
    } else {
      // ── TEMPLATE (production) ──────────────────────────────────────────────
      messageBody = {
        messaging_product: 'whatsapp',
        to: phone,
        type: 'template',
        template: {
          name: templateName,
          language: {code: templateLang},
          components: [
            {
              type: 'body',
              parameters: [
                {type: 'text', text: customerName},
                {type: 'text', text: orderId},
                {type: 'text', text: `₹${total}`},
                {type: 'text', text: paymentMethod},
                {type: 'text', text: address},
              ],
            },
          ],
        },
      };
    }

    const metaResponse = await fetch(
      `https://graph.facebook.com/v18.0/${phoneNumberId}/messages`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(messageBody),
      },
    );

    const data = await metaResponse.json();

    if (!metaResponse.ok) {
      console.error('Meta Cloud API error:', JSON.stringify(data));
      return respond({error: 'Failed to send WhatsApp message.', detail: data}, 502);
    }

    const messageId = (data as {messages?: {id: string}[]}).messages?.[0]?.id;
    console.info('WhatsApp sent successfully — message ID:', messageId);
    return respond({success: true, messageId, mode: messageMode});
  } catch (err) {
    console.error('Edge function error:', err);
    return respond({error: String(err)}, 500);
  }
});

function respond(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {...corsHeaders, 'Content-Type': 'application/json'},
  });
}
