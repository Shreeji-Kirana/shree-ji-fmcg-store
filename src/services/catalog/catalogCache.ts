import type {CatalogProduct, Category} from '../../types';

const categoriesKey = 'categories';
const productsPrefix = 'products:';

const categoryCache = new Map<string, Category[]>();
const productCache = new Map<string, CatalogProduct[]>();

export function getCatalogQueryKey(params: {categorySlug?: string; search?: string} = {}) {
  return JSON.stringify({
    categorySlug: params.categorySlug ?? '',
    search: (params.search ?? '').trim().toLowerCase(),
  });
}

export function getCachedCategories() {
  return categoryCache.get(categoriesKey) ?? null;
}

export function setCachedCategories(categories: Category[]) {
  categoryCache.set(categoriesKey, categories);
}

export function getCachedProducts(params: {categorySlug?: string; search?: string} = {}) {
  return productCache.get(`${productsPrefix}${getCatalogQueryKey(params)}`) ?? null;
}

export function setCachedProducts(params: {categorySlug?: string; search?: string} = {}, products: CatalogProduct[]) {
  productCache.set(`${productsPrefix}${getCatalogQueryKey(params)}`, products);
}
