const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', {headers: corsHeaders});
  }

  try {
    const phoneNumberId = Deno.env.get('META_PHONE_NUMBER_ID');
    const accessToken = Deno.env.get('META_WHATSAPP_TOKEN');

    if (!phoneNumberId || !accessToken) {
      return respond({error: 'WhatsApp service is not configured.'}, 500);
    }

    const {phone, message} = (await req.json()) as {phone: string; message: string};

    if (!phone || !message) {
      return respond({error: 'Missing phone or message.'}, 400);
    }

    const metaResponse = await fetch(
      `https://graph.facebook.com/v18.0/${phoneNumberId}/messages`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: phone,
          type: 'text',
          text: {preview_url: false, body: message},
        }),
      },
    );

    const data = await metaResponse.json();

    if (!metaResponse.ok) {
      console.error('Meta Cloud API error:', JSON.stringify(data));
      return respond({error: 'Failed to send WhatsApp message.'}, 502);
    }

    // data.messages[0].id is the WhatsApp message ID
    return respond({success: true, messageId: (data as {messages?: {id: string}[]}).messages?.[0]?.id});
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
