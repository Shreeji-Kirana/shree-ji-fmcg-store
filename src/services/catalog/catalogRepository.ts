import type {CatalogProduct, Category, ServiceablePincode, StoreSettings} from '../../types';
import {isSupabaseConfigured} from '../../lib/supabase/client';
import {
  buildCatalogProducts,
  categories,
  products,
  serviceablePincodes,
  storeSettings,
} from './mockCatalog';
import {supabaseCatalogRepository} from './supabaseCatalogRepository';

export interface CatalogRepository {
  listCategories(): Promise<Category[]>;
  listProducts(params?: {categorySlug?: string; search?: string}): Promise<CatalogProduct[]>;
  getProductBySlug(slug: string): Promise<CatalogProduct | null>;
  getServiceablePincode(pincode: string): Promise<ServiceablePincode | null>;
  getStoreSettings(): Promise<StoreSettings>;
}

export const mockCatalogRepository: CatalogRepository = {
  async listCategories() {
    return categories.filter((category) => category.isActive);
  },

  async listProducts(params = {}) {
    let result = buildCatalogProducts(products.filter((product) => product.isActive));

    if (params.categorySlug) {
      const category = categories.find((item) => item.slug === params.categorySlug);
      result = category ? result.filter((product) => product.categoryId === category.id) : [];
    }

    if (params.search?.trim()) {
      const query = params.search.trim().toLowerCase();
      result = result.filter((product) => {
        return [
          product.name,
          product.brand,
          product.category?.name,
          ...product.variants.map((variant) => variant.variantName),
        ]
          .filter(Boolean)
          .some((value) => value?.toLowerCase().includes(query));
      });
    }

    return result;
  },

  async getProductBySlug(slug) {
    return buildCatalogProducts().find((product) => product.slug === slug) ?? null;
  },

  async getServiceablePincode(pincode) {
    return serviceablePincodes.find((item) => item.pincode === pincode && item.isActive) ?? null;
  },

  async getStoreSettings() {
    return storeSettings;
  },
};

export const catalogRepository = isSupabaseConfigured ? supabaseCatalogRepository : mockCatalogRepository;
