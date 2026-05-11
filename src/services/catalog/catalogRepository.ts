import type {CatalogProduct, Category, ServiceablePincode, StoreSettings} from '../../types';
import {isSupabaseConfigured} from '../../lib/supabase/client';
import {supabaseCatalogRepository} from './supabaseCatalogRepository';
import {
  getCachedCategories,
  getCachedProducts,
  setCachedCategories,
  setCachedProducts,
} from './catalogCache';

export interface CatalogRepository {
  listCategories(): Promise<Category[]>;
  listProducts(params?: {categorySlug?: string; search?: string}): Promise<CatalogProduct[]>;
  getProductBySlug(slug: string): Promise<CatalogProduct | null>;
  getServiceablePincode(pincode: string): Promise<ServiceablePincode | null>;
  getStoreSettings(): Promise<StoreSettings>;
}

export const catalogRepository = supabaseCatalogRepository;

if (!isSupabaseConfigured) {
  throw new Error('Supabase is required for catalog data. Please check your .env.local keys.');
}

export {getCachedCategories, getCachedProducts, setCachedCategories, setCachedProducts};
