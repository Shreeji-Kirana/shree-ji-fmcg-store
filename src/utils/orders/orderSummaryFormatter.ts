export type OrderSummaryPaymentMethod = 'cod' | 'upi' | string;

export interface OrderSummaryItem {
  productNameSnapshot: string;
  variantSnapshot?: string | null;
  priceSnapshot: number;
  quantity: number;
  total: number;
}

export interface OrderSummaryInput {
  id: string;
  customerName?: string;
  phone?: string;
  addressLine1: string;
  addressLine2?: string | null;
  landmark?: string | null;
  city: string;
  state?: string | null;
  pincode: string;
  paymentMethod: OrderSummaryPaymentMethod;
  subtotal: number;
  deliveryFee: number;
  total: number;
  items: OrderSummaryItem[];
}

export interface FormattedOrderSummary {
  shortSummary: string;
  whatsappSummary: string;
  plainTextSummary: string;
}

const estimatedDeliveryText = 'Today within 45-60 mins';

export function formatOrderSummary(order: OrderSummaryInput): FormattedOrderSummary {
  const orderNumber = formatOrderNumber(order.id);
  const paymentLabel = formatPaymentMethod(order.paymentMethod);
  const itemLines = formatOrderItems(order.items);
  const addressLines = formatAddressLines(order);
  const itemCount = order.items.reduce((count, item) => count + item.quantity, 0);

  const totalsLines = [
    `Subtotal: ${formatCurrency(order.subtotal)}`,
    `Delivery Fee: ${formatCurrency(order.deliveryFee)}`,
    `Total: ${formatCurrency(order.total)}`,
  ];

  const plainTextSummary = [
    `Order ${orderNumber}`,
    '',
    'Items:',
    ...itemLines,
    '',
    ...totalsLines,
    '',
    `Payment: ${paymentLabel}`,
    '',
    'Estimated Delivery:',
    estimatedDeliveryText,
    '',
    'Delivery Address:',
    ...addressLines,
  ].join('\n');

  return {
    shortSummary: `Order ${orderNumber} • ${itemCount} ${itemCount === 1 ? 'item' : 'items'} • ${formatCurrency(order.total)} • ${paymentLabel}`,
    whatsappSummary: plainTextSummary,
    plainTextSummary,
  };
}

export function formatOrderItems(items: OrderSummaryItem[]) {
  return items.map((item) => {
    const itemName = formatItemName(item.productNameSnapshot, item.variantSnapshot);
    return `• ${itemName} × ${item.quantity} = ${formatCurrency(item.total)}`;
  });
}

export function formatCurrency(amount: number) {
  return `₹${amount.toLocaleString('en-IN', {
    maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    minimumFractionDigits: 0,
  })}`;
}

export function formatPaymentMethod(paymentMethod: OrderSummaryPaymentMethod) {
  const normalizedPaymentMethod = paymentMethod.trim().toLowerCase();

  if (normalizedPaymentMethod === 'cod') {
    return 'Cash on Delivery';
  }

  if (normalizedPaymentMethod === 'upi') {
    return 'UPI';
  }

  return toTitleCase(paymentMethod);
}

function formatOrderNumber(orderId: string) {
  const trimmedOrderId = orderId.trim();

  if (!trimmedOrderId) {
    return '#';
  }

  return trimmedOrderId.startsWith('#') ? trimmedOrderId : `#${trimmedOrderId}`;
}

function formatItemName(productNameSnapshot: string, variantSnapshot?: string | null) {
  const productName = normalizeWhitespace(productNameSnapshot);
  const variant = normalizeWhitespace(variantSnapshot ?? '');

  if (!variant || isGenericVariant(variant) || stringsMatch(productName, variant) || productIncludesVariant(productName, variant)) {
    return productName;
  }

  return `${productName} ${variant}`;
}

function formatAddressLines(order: OrderSummaryInput) {
  return [
    order.addressLine1,
    order.addressLine2,
    order.landmark,
    [order.city, order.pincode].filter(Boolean).join(' - '),
    order.state,
  ]
    .map((line) => normalizeWhitespace(line ?? ''))
    .filter(Boolean);
}

function normalizeWhitespace(value: string) {
  return value.trim().replace(/\s+/g, ' ');
}

function isGenericVariant(variant: string) {
  return ['standard', 'default', 'regular', 'na', 'n/a'].includes(variant.toLowerCase());
}

function stringsMatch(left: string, right: string) {
  return left.toLowerCase() === right.toLowerCase();
}

function productIncludesVariant(productName: string, variant: string) {
  return productName.toLowerCase().split(/\s+/).includes(variant.toLowerCase());
}

function toTitleCase(value: string) {
  return normalizeWhitespace(value)
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}
