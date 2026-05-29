import {supabase} from '../../lib/supabase/client';

const whatsappOrderConfirmationFunction = 'send-whatsapp-order-confirmation';

export interface WhatsAppOrderConfirmationPayload {
  phone: string;
  customerName: string;
  orderId: string;
  total: number;
  paymentMethod: string;
  address: string;
}

interface WhatsAppOrderConfirmationResponse {
  success?: boolean;
  messageId?: string;
}

export async function sendWhatsAppOrderConfirmation(payload: WhatsAppOrderConfirmationPayload) {
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }

  const normalizedPayload = {
    ...payload,
    phone: normalizeWhatsAppPhone(payload.phone),
  };

  const {error} = await supabase.functions.invoke<WhatsAppOrderConfirmationResponse>(
    whatsappOrderConfirmationFunction,
    {body: normalizedPayload},
  );

  if (error) {
    throw new Error(error.message);
  }
}

function normalizeWhatsAppPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');

  if (digits.length === 10) {
    return `91${digits}`;           // 9876543210 → 919876543210
  }

  if (digits.length === 11 && digits.startsWith('0')) {
    return `91${digits.slice(1)}`;  // 09876543210 → 919876543210
  }

  return digits;                    // already has country code
}
