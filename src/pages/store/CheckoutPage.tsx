import {ArrowLeft, CheckCircle2, Truck} from 'lucide-react';
import type React from 'react';
import {FormEvent, useEffect, useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {Button} from '../../components/ui/Button';
import {Input} from '../../components/ui/Input';
import {Card} from '../../components/ui/Card';
import {useCart} from '../../features/cart/CartContext';
import {orderRepository} from '../../services/orders/orderRepository';
import type {CreateOrderInput, Order, PaymentMethod} from '../../types';
import {paths} from '../../app/paths';
import {
  checkDeliveryAvailability,
  getSelectedPincode,
  saveSelectedPincode,
  type DeliveryAvailability,
} from '../../services/delivery/deliveryService';
import {
  formatOrderSummary,
  type FormattedOrderSummary,
  type OrderSummaryInput,
} from '../../utils/orders/orderSummaryFormatter';
import {sendWhatsAppOrderConfirmation} from '../../services/notifications/whatsappOrderConfirmationService';

// ---------------------------------------------------------------------------
// Razorpay helpers
// ---------------------------------------------------------------------------

function loadRazorpayScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof window !== 'undefined' && window.Razorpay) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load payment SDK. Please check your connection and try again.'));
    document.head.appendChild(script);
  });
}

async function createRazorpayOrder(amountInPaise: number): Promise<string> {
  const response = await fetch('/api/create-razorpay-order', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({amount: amountInPaise, currency: 'INR'}),
  });
  if (!response.ok) {
    throw new Error('Could not initiate payment. Please try again.');
  }
  const data = (await response.json()) as {id?: string; error?: string};
  if (!data.id) throw new Error(data.error ?? 'Payment initiation failed.');
  return data.id;
}

function openRazorpayModal(options: {
  razorpayOrderId: string;
  amountInPaise: number;
  customerName: string;
  phone: string;
}): Promise<RazorpayPaymentResponse> {
  return new Promise((resolve, reject) => {
    const key = import.meta.env.VITE_RAZORPAY_KEY_ID;
    if (!key) {
      reject(new Error('Payment is not configured. Please contact support.'));
      return;
    }

    let settled = false;

    const rzp = new window.Razorpay({
      key,
      amount: options.amountInPaise,
      currency: 'INR',
      name: 'ShreeJi Store',
      description: 'Order Payment',
      order_id: options.razorpayOrderId,
      handler(response) {
        settled = true;
        resolve(response);
      },
      prefill: {name: options.customerName, contact: options.phone},
      theme: {color: '#ca8a04'},
      modal: {
        ondismiss() {
          if (!settled) {
            settled = true;
            reject(new Error('Payment cancelled'));
          }
        },
      },
    });

    rzp.on('payment.failed', () => {
      if (!settled) {
        settled = true;
        reject(new Error('Payment failed. Please try again or choose Cash on Delivery.'));
      }
    });

    rzp.open();
  });
}

async function verifyRazorpayPayment(
  response: RazorpayPaymentResponse,
  expectedAmountInPaise: number,
): Promise<boolean> {
  const res = await fetch('/api/verify-payment', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({...response, expectedAmountInPaise}),
  });
  if (!res.ok) return false;
  const data = (await res.json()) as {verified?: boolean; amountInPaise?: number};
  // Double-check the returned amount matches our expectation (defence in depth)
  if (data.verified && typeof data.amountInPaise === 'number') {
    return data.amountInPaise === expectedAmountInPaise;
  }
  return data.verified === true;
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export function CheckoutPage() {
  const navigate = useNavigate();
  const {items, subtotal, clearCart, validateCart} = useCart();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);
  const [createdOrderSummary, setCreatedOrderSummary] = useState<FormattedOrderSummary | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [deliveryArea, setDeliveryArea] = useState<DeliveryAvailability | null>(null);
  const [deliveryError, setDeliveryError] = useState<string | null>(null);
  const [isDeliveryLoading, setIsDeliveryLoading] = useState(true);
  const [selectedPincode] = useState(() => getSelectedPincode() ?? '');
  const deliveryFee = deliveryArea?.deliveryFee ?? 0;
  const minimumOrderError =
    deliveryArea && subtotal < deliveryArea.minOrder ? `Minimum order for your area is ₹${deliveryArea.minOrder}` : null;

  useEffect(() => {
    if (!selectedPincode) {
      setDeliveryArea(null);
      setDeliveryError('Please verify your delivery pincode before checkout.');
      setIsDeliveryLoading(false);
      return;
    }

    setIsDeliveryLoading(true);
    void checkDeliveryAvailability(selectedPincode)
      .then((result) => {
        setDeliveryArea(result.data);
        setDeliveryError(result.isAvailable ? null : result.error);
      })
      .finally(() => setIsDeliveryLoading(false));
  }, [selectedPincode]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const submittedPincode = String(form.get('pincode'));
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      // 1. Verify delivery pincode
      const deliveryResult = await checkDeliveryAvailability(submittedPincode);

      if (!deliveryResult.isAvailable || !deliveryResult.data) {
        setDeliveryArea(null);
        setDeliveryError(deliveryResult.error);
        setSubmitError(deliveryResult.error ?? 'Delivery is not available for this pincode yet.');
        return;
      }

      saveSelectedPincode(deliveryResult.data.pincode);
      setDeliveryArea(deliveryResult.data);
      setDeliveryError(null);

      // 2. Validate cart stock
      const validation = await validateCart();

      if (!validation.isValid) {
        setSubmitError(validation.issues.map((issue) => issue.message).join(' '));
        return;
      }

      const validItems = validation.cart.items;
      const validSubtotal = validItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

      if (validSubtotal < deliveryResult.data.minOrder) {
        setSubmitError(`Minimum order for your area is ₹${deliveryResult.data.minOrder}`);
        return;
      }

      // 3. Build order input
      const orderInput: CreateOrderInput = {
        customerName: String(form.get('customerName')),
        phone: String(form.get('phone')),
        addressLine1: String(form.get('addressLine1')),
        addressLine2: String(form.get('addressLine2') || ''),
        landmark: String(form.get('landmark') || ''),
        city: String(form.get('city') || 'Mandsaur'),
        state: String(form.get('state') || 'Madhya Pradesh'),
        pincode: deliveryResult.data.pincode,
        notes: String(form.get('notes') || ''),
        paymentMethod,
        subtotal: validSubtotal,
        deliveryFee: deliveryResult.data.deliveryFee,
        total: validSubtotal + deliveryResult.data.deliveryFee,
        items: validItems.map((item) => ({
          productVariantId: item.product_variant_id,
          productNameSnapshot: item.product_name,
          variantSnapshot: item.variant_name,
          priceSnapshot: item.price,
          quantity: item.quantity,
          total: item.price * item.quantity,
        })),
      };

      if (paymentMethod === 'cod') {
        // 4a. COD: create order directly
        await placeOrder(orderInput);
      } else {
        // 4b. UPI: go through Razorpay
        await loadRazorpayScript();
        const rzpOrderId = await createRazorpayOrder(orderInput.total * 100);
        const paymentResponse = await openRazorpayModal({
          razorpayOrderId: rzpOrderId,
          amountInPaise: orderInput.total * 100,
          customerName: orderInput.customerName,
          phone: orderInput.phone,
        });

        const amountInPaise = orderInput.total * 100;
        const verified = await verifyRazorpayPayment(paymentResponse, amountInPaise);
        if (!verified) {
          throw new Error('Payment verification failed. Please contact us on WhatsApp if your money was deducted.');
        }

        // Attach Razorpay payment ID to notes for store owner reference
        const notesWithPaymentId = orderInput.notes
          ? `${orderInput.notes} | Razorpay: ${paymentResponse.razorpay_payment_id}`
          : `Razorpay: ${paymentResponse.razorpay_payment_id}`;

        // If order creation fails after payment is captured we must surface the
        // payment ID so the customer can request a refund — do NOT swallow this.
        try {
          await placeOrder({...orderInput, notes: notesWithPaymentId, paymentStatus: 'paid'});
        } catch (orderError) {
          const reason = orderError instanceof Error ? orderError.message : 'Unknown error';
          throw new Error(
            `Your payment was captured (ID: ${paymentResponse.razorpay_payment_id}) but the order could not be created: ${reason}. ` +
            `Please contact us on WhatsApp with this payment ID and we will process your order or issue a refund.`,
          );
        }
      }
    } catch (error) {
      if (error instanceof Error && error.message !== 'Payment cancelled') {
        setSubmitError(error.message);
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  async function placeOrder(orderInput: CreateOrderInput) {
    const order = await orderRepository.createGuestOrder(orderInput);
    const summary = safelyFormatOrderSummary({
      id: order.id,
      customerName: orderInput.customerName,
      phone: orderInput.phone,
      addressLine1: orderInput.addressLine1,
      addressLine2: orderInput.addressLine2,
      landmark: orderInput.landmark,
      city: orderInput.city,
      state: orderInput.state,
      pincode: orderInput.pincode,
      paymentMethod: orderInput.paymentMethod,
      subtotal: orderInput.subtotal,
      deliveryFee: orderInput.deliveryFee,
      total: orderInput.total,
      items: orderInput.items.map((item) => ({
        productNameSnapshot: item.productNameSnapshot,
        variantSnapshot: item.variantSnapshot,
        priceSnapshot: item.priceSnapshot,
        quantity: item.quantity,
        total: item.total,
      })),
    });

    clearCart();
    setCreatedOrderSummary(summary);
    setCreatedOrder(order);
    void sendWhatsAppConfirmation(orderInput, order.id);
  }

  if (createdOrder) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-6 px-1 py-8 text-center sm:py-10">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary-100 text-accent-900">
          <CheckCircle2 size={44} />
        </div>
        <div>
          <h1 className="text-3xl font-black text-accent-900">Order Confirmed</h1>
          <p className="mt-2 text-sm font-medium text-gray-500">Order ID {createdOrder.id}</p>
        </div>
        <Card className="w-full p-4 text-left sm:p-5">
          {createdOrderSummary ? (
            <>
              <p className="text-sm font-bold text-accent-900">{createdOrderSummary.shortSummary}</p>
              <pre className="mt-4 whitespace-pre-wrap font-sans text-sm leading-6 text-gray-700">{createdOrderSummary.plainTextSummary}</pre>
            </>
          ) : (
            <>
              <p className="text-sm font-bold">Customer</p>
              <p className="text-sm text-gray-600">{createdOrder.customerName}</p>
              <p className="mt-4 text-sm font-bold">Total</p>
              <p className="text-2xl font-black text-primary-700">₹{createdOrder.total}</p>
            </>
          )}
        </Card>
        <Button fullWidth onClick={() => navigate(paths.store)}>
          Continue Shopping
        </Button>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-md px-1 py-10 text-center">
        <h1 className="text-2xl font-black">Your basket is empty</h1>
        <p className="mt-2 text-sm text-gray-500">Add items before checkout.</p>
        <Button className="mt-5" onClick={() => navigate(paths.store)}>
          Back to Store
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-5 pb-6 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,360px)] lg:gap-6">
      <section className="min-w-0">
        <div className="mb-5 flex items-center gap-3">
          <Button className="shrink-0" variant="ghost" size="icon" onClick={() => navigate(paths.store)}>
            <ArrowLeft size={20} />
          </Button>
          <div className="min-w-0">
            <h1 className="text-2xl font-black leading-tight">Checkout</h1>
            <p className="text-sm text-gray-500">Guest checkout for local delivery.</p>
          </div>
        </div>

        <form id="checkout-form" className="space-y-5" onSubmit={handleSubmit}>
          <Card className="space-y-4 p-4 sm:p-5">
            <h2 className="font-black">Customer Details</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Full Name" name="customerName" required />
              <Input label="Phone" name="phone" required inputMode="tel" />
            </div>
          </Card>

          <Card className="space-y-4 p-4 sm:p-5">
            <h2 className="font-black">Delivery Address</h2>
            <Input label="Address Line 1" name="addressLine1" required />
            <Input label="Address Line 2" name="addressLine2" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Landmark" name="landmark" />
              <Input
                label="Pincode"
                name="pincode"
                defaultValue={selectedPincode}
                required
                inputMode="numeric"
                onChange={() => {
                  setDeliveryArea(null);
                  setDeliveryError(null);
                  setSubmitError(null);
                }}
              />
              <Input label="City" name="city" defaultValue="Mandsaur" required />
              <Input label="State" name="state" defaultValue="Madhya Pradesh" required />
            </div>
            <Input label="Notes" name="notes" />
          </Card>

          <Card className="space-y-4 p-4 sm:p-5">
            <h2 className="font-black">Payment</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <PaymentOption
                active={paymentMethod === 'cod'}
                label="Cash on Delivery"
                description="Pay when your order arrives."
                icon={<Truck size={18} />}
                onClick={() => setPaymentMethod('cod')}
              />
              <PaymentOption
                active={paymentMethod === 'upi'}
                label="UPI / Card"
                description="Pay now via Razorpay — UPI, cards, netbanking."
                icon={<RazorpayIcon />}
                onClick={() => setPaymentMethod('upi')}
              />
            </div>
          </Card>
        </form>
      </section>

      <Card className="h-fit p-4 sm:p-5">
        <h2 className="font-black">Order Summary</h2>
        <div className="mt-4 space-y-3">
          {items.map((item) => (
            <div key={item.product_variant_id} className="flex min-w-0 justify-between gap-3 text-sm">
              <span className="min-w-0 break-words text-gray-600">
                {item.product_name} {item.variant_name} × {item.quantity}
              </span>
              <span className="shrink-0 font-bold">₹{item.price * item.quantity}</span>
            </div>
          ))}
        </div>
        <div className="mt-5 space-y-2 border-t border-gray-100 pt-4 text-sm">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span className="font-bold">₹{subtotal}</span>
          </div>
          <div className="flex justify-between">
            <span>Delivery</span>
            <span className="font-bold">{isDeliveryLoading ? 'Checking...' : deliveryArea ? `₹${deliveryFee}` : '--'}</span>
          </div>
          <div className="flex justify-between text-lg">
            <span className="font-black">Total</span>
            <span className="font-black text-primary-700">₹{subtotal + deliveryFee}</span>
          </div>
        </div>
        {(minimumOrderError || deliveryError || submitError) && (
          <div className="mt-4 rounded-xl border border-red-100 bg-red-50 p-3 text-sm font-semibold text-red-700">
            {submitError ?? minimumOrderError ?? deliveryError}
          </div>
        )}
        <Button form="checkout-form" type="submit" fullWidth size="lg" className="mt-5" disabled={isSubmitting || isDeliveryLoading}>
          {isSubmitting
            ? paymentMethod === 'upi'
              ? 'Processing Payment...'
              : 'Creating Order...'
            : paymentMethod === 'upi'
              ? 'Pay with UPI / Card'
              : 'Place Order'}
        </Button>
        {paymentMethod === 'upi' && (
          <p className="mt-2 text-center text-xs text-gray-400">Secured by Razorpay</p>
        )}
      </Card>
    </div>
  );
}

function safelyFormatOrderSummary(order: OrderSummaryInput) {
  try {
    return formatOrderSummary(order);
  } catch {
    return null;
  }
}

async function sendWhatsAppConfirmation(orderInput: CreateOrderInput, orderId: string) {
  const paymentMethodLabel = orderInput.paymentMethod === 'upi' ? 'UPI / Razorpay' : 'Cash on Delivery';
  const addressParts = [
    orderInput.addressLine1,
    orderInput.landmark,
    orderInput.city,
    orderInput.pincode,
  ].filter(Boolean);
  const address = addressParts.join(', ');

  try {
    await sendWhatsAppOrderConfirmation({
      phone: orderInput.phone,
      customerName: orderInput.customerName,
      orderId,
      total: orderInput.total,
      paymentMethod: paymentMethodLabel,
      address,
    });
    console.info('WhatsApp confirmation sent for order', orderId);
  } catch (error) {
    // Non-critical — order is already placed, just log the failure
    console.warn('WhatsApp confirmation failed:', error);
  }
}

function PaymentOption({
  active,
  icon,
  label,
  description,
  onClick,
}: {
  active: boolean;
  icon: React.ReactNode;
  label: string;
  description: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={`flex min-w-0 items-start gap-3 rounded-xl border-2 p-3 text-left sm:p-4 ${
        active ? 'border-primary-500 bg-primary-50' : 'border-gray-100 bg-white text-gray-600'
      }`}
      onClick={onClick}
    >
      <span className={`mt-0.5 shrink-0 ${active ? 'text-accent-900' : ''}`}>{icon}</span>
      <span className="min-w-0">
        <span className={`block font-bold ${active ? 'text-accent-900' : ''}`}>{label}</span>
        <span className="block text-xs font-medium text-gray-500">{description}</span>
      </span>
    </button>
  );
}

function RazorpayIcon() {
  return (
    <svg width={18} height={18} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M21.397 5.488L15.27 21.458l-3.115-8.13 5.428-3.165-7.988 2.866L6.45 2.544l14.947 2.944z" />
    </svg>
  );
}
