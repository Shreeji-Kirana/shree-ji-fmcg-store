import {supabase} from '../../lib/supabase/client';

const selectedPincodeKey = 'selected_pincode';

interface ServiceablePincodeRow {
  id: string;
  area_name: string | null;
  pincode: string;
  district: string | null;
  state: string | null;
  delivery_fee: number | string;
  min_order: number | string;
  is_active: boolean;
  created_at: string | null;
}

export interface DeliveryAvailability {
  id: string;
  areaName?: string;
  pincode: string;
  district?: string;
  state?: string;
  deliveryFee: number;
  minOrder: number;
  isActive: boolean;
  createdAt?: string;
}

export interface DeliveryAvailabilityResult {
  isAvailable: boolean;
  data: DeliveryAvailability | null;
  error: string | null;
}

export async function checkDeliveryAvailability(pincode: string): Promise<DeliveryAvailabilityResult> {
  const normalizedPincode = normalizePincode(pincode);

  if (!/^\d{6}$/.test(normalizedPincode)) {
    return {
      isAvailable: false,
      data: null,
      error: 'Please enter a valid 6-digit pincode.',
    };
  }

  if (!supabase) {
    return {
      isAvailable: false,
      data: null,
      error: 'Delivery check is unavailable right now. Please try again.',
    };
  }

  try {
    const {data, error} = await supabase
      .from('serviceable_pincodes')
      .select('*')
      .eq('pincode', normalizedPincode)
      .eq('is_active', true)
      .limit(1)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return {
          isAvailable: false,
          data: null,
          error: 'Delivery is not available for this pincode yet.',
        };
      }

      return {
        isAvailable: false,
        data: null,
        error: 'Could not verify delivery for this pincode. Please try again.',
      };
    }

    return {
      isAvailable: true,
      data: mapServiceablePincode(data as ServiceablePincodeRow),
      error: null,
    };
  } catch {
    return {
      isAvailable: false,
      data: null,
      error: 'Network error while checking delivery. Please try again.',
    };
  }
}

export function saveSelectedPincode(pincode: string) {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(selectedPincodeKey, normalizePincode(pincode));
}

export function getSelectedPincode() {
  if (typeof window === 'undefined') {
    return null;
  }

  return window.localStorage.getItem(selectedPincodeKey);
}

export function clearSelectedPincode() {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.removeItem(selectedPincodeKey);
}

function normalizePincode(pincode: string) {
  return pincode.replace(/\D/g, '').slice(0, 6);
}

function mapServiceablePincode(row: ServiceablePincodeRow): DeliveryAvailability {
  return {
    id: row.id,
    areaName: row.area_name ?? undefined,
    pincode: row.pincode,
    district: row.district ?? undefined,
    state: row.state ?? undefined,
    deliveryFee: Number(row.delivery_fee),
    minOrder: Number(row.min_order),
    isActive: row.is_active,
    createdAt: row.created_at ?? undefined,
  };
}
