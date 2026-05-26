import {supabase} from '../../lib/supabase/client';

const whatsappOrderConfirmationFunction = 'send-whatsapp-order-confirmation';

export interface WhatsAppOrderConfirmationPayload {
  phone: string;
  message: string;
}

interface WhatsAppOrderConfirmationResponse {
  success?: boolean;
  messageId?: string;
}

export async function sendWhatsAppOrderConfirmation(payload: WhatsAppOrderConfirmationPayload) {
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }

  const normalizedPayload: WhatsAppOrderConfirmationPayload = {
    phone: normalizeWhatsAppPhone(payload.phone),
    message: payload.message,
  };

  const {error} = await supabase.functions.invoke<WhatsAppOrderConfirmationResponse>(whatsappOrderConfirmationFunction, {
    body: normalizedPayload,
  });

  if (error) {
    throw new Error(error.message);
  }
}

function normalizeWhatsAppPhone(phone: string) {
  const digits = phone.replace(/\D/g, '');

  if (digits.length === 10) {
    return `91${digits}`;
  }

  if (digits.length === 11 && digits.startsWith('0')) {
    return `91${digits.slice(1)}`;
  }

  return digits;
}
