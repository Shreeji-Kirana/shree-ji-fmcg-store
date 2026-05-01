import {supabase} from '../../lib/supabase/client';
import type {CatalogProduct, Category, Product, ProductVariant, ServiceablePincode, StoreSettings} from '../../types';
import {buildCatalogProducts, categories, serviceablePincodes, storeSettings as fallbackSettings} from './mockCatalog';
import type {CatalogRepository} from './catalogRepository';

interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  image_url: string | null;
  is_active: boolean;
}

interface ProductRow {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  brand: string | null;
  description: string | null;
  image_url: string | null;
  is_active: boolean;
  categories?: CategoryRow | CategoryRow[] | null;
  product_variants?: ProductVariantRow[] | null;
}

interface ProductVariantRow {
  id: string;
  product_id: string;
  variant_name: string;
  unit_value: number | string | null;
  unit_type: ProductVariant['unitType'];
  price: number | string;
  mrp: number | string | null;
  stock_qty: number;
  sku: string | null;
  is_active: boolean;
}

interface ServiceablePincodeRow {
  pincode: string;
  delivery_fee: number | string;
  min_order: number | string;
  is_active: boolean;
}

interface SettingsRow {
  store_name?: string | null;
  whatsapp_number?: string | null;
  support_number?: string | null;
  upi_id?: string | null;
  cod_enabled?: boolean | null;
  delivery_enabled?: boolean | null;
}

export const supabaseCatalogRepository: CatalogRepository = {
  async listCategories() {
    return withCatalogFallback('listCategories', () => categories.filter((category) => category.isActive), async () => {
      const client = getSupabaseClient();
      const {data, error} = await client
        .from('categories')
        .select('id, name, slug, image_url, is_active')
        .eq('is_active', true)
        .order('name');

      if (error) throw error;
      return (data ?? []).map(mapCategory);
    });
  },

  async listProducts(params = {}) {
    return withCatalogFallback('listProducts', () => {
      let result = buildCatalogProducts();

      if (params.categorySlug) {
        const category = categories.find((item) => item.slug === params.categorySlug);
        result = category ? result.filter((product) => product.categoryId === category.id) : [];
      }

      if (params.search?.trim()) {
        const query = params.search.trim().toLowerCase();
        result = result.filter((product) => product.name.toLowerCase().includes(query));
      }

      return result;
    }, async () => {
      const client = getSupabaseClient();
      let query = client
        .from('products')
        .select(
          `
          id,
          category_id,
          name,
          slug,
          brand,
          description,
          image_url,
          is_active,
          categories!inner(id, name, slug, image_url, is_active),
          product_variants(id, product_id, variant_name, unit_value, unit_type, price, mrp, stock_qty, sku, is_active)
        `,
        )
        .eq('is_active', true)
        .eq('categories.is_active', true)
        .order('name');

      if (params.categorySlug) {
        query = query.eq('categories.slug', params.categorySlug);
      }

      if (params.search?.trim()) {
        query = query.ilike('name', `%${params.search.trim()}%`);
      }

      const {data, error} = await query;
      if (error) throw error;

      return (data ?? []).map((row) => mapCatalogProduct(row as unknown as ProductRow));
    });
  },

  async getProductBySlug(slug) {
    return withCatalogFallback('getProductBySlug', () => {
      return buildCatalogProducts().find((product) => product.slug === slug) ?? null;
    }, async () => {
      const client = getSupabaseClient();
      const {data, error} = await client
        .from('products')
        .select(
          `
          id,
          category_id,
          name,
          slug,
          brand,
          description,
          image_url,
          is_active,
          categories(id, name, slug, image_url, is_active),
          product_variants(id, product_id, variant_name, unit_value, unit_type, price, mrp, stock_qty, sku, is_active)
        `,
        )
        .eq('slug', slug)
        .eq('is_active', true)
        .maybeSingle();

      if (error) throw error;
      return data ? mapCatalogProduct(data as unknown as ProductRow) : null;
    });
  },

  async getServiceablePincode(pincode) {
    return withCatalogFallback('getServiceablePincode', () => {
      return serviceablePincodes.find((item) => item.pincode === pincode && item.isActive) ?? null;
    }, async () => {
      const client = getSupabaseClient();
      const {data, error} = await client
        .from('serviceable_pincodes')
        .select('pincode, delivery_fee, min_order, is_active')
        .eq('pincode', pincode)
        .eq('is_active', true)
        .maybeSingle();

      if (error) throw error;
      return data ? mapServiceablePincode(data as ServiceablePincodeRow) : null;
    });
  },

  async getStoreSettings() {
    return withCatalogFallback('getStoreSettings', () => fallbackSettings, async () => {
      const client = getSupabaseClient();
      const {data, error} = await client.from('settings').select('*').limit(1).maybeSingle();

      if (error) throw error;
      return mapSettings(data as SettingsRow | null);
    });
  },
};

function getSupabaseClient() {
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }

  return supabase;
}

async function withCatalogFallback<T>(operation: keyof CatalogRepository, fallback: () => T, callback: () => Promise<T>): Promise<T> {
  try {
    return await callback();
  } catch (error) {
    console.warn(`Supabase catalog ${operation} failed. Falling back to local catalog.`, error);
    return fallback();
  }
}

function mapCategory(row: CategoryRow): Category {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    imageUrl: row.image_url ?? undefined,
    isActive: row.is_active,
  };
}

function mapProduct(row: ProductRow): Product {
  return {
    id: row.id,
    categoryId: row.category_id,
    name: row.name,
    slug: row.slug,
    brand: row.brand ?? undefined,
    description: row.description ?? undefined,
    imageUrl: row.image_url ?? undefined,
    isActive: row.is_active,
  };
}

function mapVariant(row: ProductVariantRow): ProductVariant {
  return {
    id: row.id,
    productId: row.product_id,
    variantName: row.variant_name,
    unitValue: row.unit_value === null ? undefined : Number(row.unit_value),
    unitType: row.unit_type,
    price: Number(row.price),
    mrp: row.mrp === null ? undefined : Number(row.mrp),
    stockQty: row.stock_qty,
    sku: row.sku ?? undefined,
    isActive: row.is_active,
  };
}

function mapCatalogProduct(row: ProductRow): CatalogProduct {
  return {
    ...mapProduct(row),
    category: getRelatedCategory(row.categories) ? mapCategory(getRelatedCategory(row.categories) as CategoryRow) : undefined,
    variants: (row.product_variants ?? []).filter((variant) => variant.is_active).map(mapVariant),
  };
}

function getRelatedCategory(category: ProductRow['categories']) {
  return Array.isArray(category) ? category[0] : category;
}

function mapServiceablePincode(row: ServiceablePincodeRow): ServiceablePincode {
  return {
    pincode: row.pincode,
    deliveryFee: Number(row.delivery_fee),
    minOrder: Number(row.min_order),
    isActive: row.is_active,
  };
}

function mapSettings(row: SettingsRow | null): StoreSettings {
  return {
    storeName: row?.store_name || fallbackSettings.storeName,
    whatsappNumber: row?.whatsapp_number || fallbackSettings.whatsappNumber,
    supportNumber: row?.support_number || fallbackSettings.supportNumber,
    upiId: row?.upi_id || fallbackSettings.upiId,
    codEnabled: row?.cod_enabled ?? fallbackSettings.codEnabled,
    deliveryEnabled: row?.delivery_enabled ?? fallbackSettings.deliveryEnabled,
  };
}
