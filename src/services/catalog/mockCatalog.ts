import type {Category, CatalogProduct, Product, ProductVariant, ServiceablePincode, StoreSettings} from '../../types';
import heroImageUrl from '../../assets/images/shreeji_hero_1777014125137.png';

export const categories: Category[] = [
  {id: 'cat-bath-soaps', name: 'Bath Soaps', slug: 'bath-soaps', isActive: true},
  {id: 'cat-cleaning', name: 'Cleaning & Detergents', slug: 'cleaning-detergents', isActive: true},
  {id: 'cat-beverages', name: 'Beverages', slug: 'beverages', isActive: true},
  {id: 'cat-biscuits', name: 'Biscuits', slug: 'biscuits', isActive: true},
  {id: 'cat-staples', name: 'Grocery Staples', slug: 'grocery-staples', isActive: true},
  {id: 'cat-snacks', name: 'Snacks', slug: 'snacks', isActive: true},
];

export const products: Product[] = [
  product('prod-lifebuoy', 'cat-bath-soaps', 'Lifebuoy', 'lifebuoy', 'Lifebuoy'),
  product('prod-pears', 'cat-bath-soaps', 'Pears', 'pears', 'Pears'),
  product('prod-dove', 'cat-bath-soaps', 'Dove', 'dove', 'Dove'),
  product('prod-rose-soap', 'cat-bath-soaps', 'Rose Soap', 'rose-soap'),
  product('prod-organic-hand-soap', 'cat-bath-soaps', 'Organic Hand Soap', 'organic-hand-soap'),
  product('prod-nirma', 'cat-cleaning', 'Nirma', 'nirma', 'Nirma'),
  product('prod-rin', 'cat-cleaning', 'Rin', 'rin', 'Rin'),
  product('prod-ghadi', 'cat-cleaning', 'Ghadi', 'ghadi', 'Ghadi'),
  product('prod-aalay', 'cat-cleaning', 'Aalay', 'aalay'),
  product('prod-vim', 'cat-cleaning', 'Vim', 'vim', 'Vim'),
  product('prod-dettol-liquid', 'cat-cleaning', 'Dettol Liquid', 'dettol-liquid', 'Dettol'),
  product('prod-fanta', 'cat-beverages', 'Fanta', 'fanta', 'Fanta'),
  product('prod-campa', 'cat-beverages', 'Campa', 'campa', 'Campa'),
  product('prod-limca', 'cat-beverages', 'Limca', 'limca', 'Limca'),
  product('prod-thums-up', 'cat-beverages', 'Thums Up', 'thums-up', 'Thums Up'),
  product('prod-sprite', 'cat-beverages', 'Sprite', 'sprite', 'Sprite'),
  product('prod-jeeru', 'cat-beverages', 'Jeeru', 'jeeru'),
  product('prod-parle-g', 'cat-biscuits', 'Parle-G', 'parle-g', 'Parle'),
  product('prod-good-day', 'cat-biscuits', 'Good Day', 'good-day', 'Britannia'),
  product('prod-marie-gold', 'cat-biscuits', 'Marie Gold', 'marie-gold', 'Britannia'),
  product('prod-bourbon', 'cat-biscuits', 'Bourbon', 'bourbon', 'Britannia'),
  product('prod-oreo', 'cat-biscuits', 'Oreo', 'oreo', 'Oreo'),
  product('prod-monaco', 'cat-biscuits', 'Monaco', 'monaco', 'Parle'),
  product('prod-krackjack', 'cat-biscuits', 'Krackjack', 'krackjack', 'Parle'),
  product('prod-50-50', 'cat-biscuits', '50-50', '50-50', 'Britannia'),
];

export const variants: ProductVariant[] = [
  variant('var-lifebuoy-small', 'prod-lifebuoy', 'Small', 10, 'piece', 84),
  variant('var-lifebuoy-big', 'prod-lifebuoy', 'Big', 35, 'piece', 42),
  variant('var-pears', 'prod-pears', 'Standard', 20, 'piece', 28),
  variant('var-dove', 'prod-dove', 'Standard', 25, 'piece', 25),
  variant('var-rose-soap', 'prod-rose-soap', 'Standard', 55, 'piece', 12),
  variant('var-organic-hand-soap', 'prod-organic-hand-soap', 'Standard', 55, 'piece', 16),
  variant('var-nirma', 'prod-nirma', 'Standard', 10, 'pack', 75),
  variant('var-rin', 'prod-rin', 'Standard', 10, 'pack', 75),
  variant('var-ghadi', 'prod-ghadi', 'Standard', 10, 'pack', 70),
  variant('var-aalay', 'prod-aalay', 'Standard', 10, 'pack', 48),
  variant('var-vim-small-bar', 'prod-vim', 'Small Bar', 5, 'piece', 90),
  variant('var-vim-liquid', 'prod-vim', 'Liquid', 15, 'pack', 40),
  variant('var-dettol-liquid', 'prod-dettol-liquid', 'Liquid', 15, 'pack', 30),
  variant('var-fanta-small', 'prod-fanta', 'Small', 20, 'piece', 36),
  variant('var-fanta-big', 'prod-fanta', 'Big', 35, 'piece', 24),
  variant('var-fanta-premium-big', 'prod-fanta', 'Premium Big', 100, 'piece', 12),
  variant('var-campa', 'prod-campa', 'Standard', 35, 'piece', 18),
  variant('var-limca', 'prod-limca', 'Small', 20, 'piece', 30),
  variant('var-thums-up-small', 'prod-thums-up', 'Small', 20, 'piece', 32),
  variant('var-thums-up-big', 'prod-thums-up', 'Big', 100, 'piece', 12),
  variant('var-sprite-big', 'prod-sprite', 'Big', 100, 'piece', 12),
  variant('var-jeeru-small', 'prod-jeeru', 'Small', 10, 'piece', 40),
  variant('var-parle-g-small', 'prod-parle-g', 'Small', 5, 'pack', 120),
  variant('var-parle-g-large', 'prod-parle-g', 'Large', 10, 'pack', 90),
  variant('var-good-day', 'prod-good-day', 'Standard', 10, 'pack', 70),
  variant('var-marie-gold', 'prod-marie-gold', 'Standard', 10, 'pack', 65),
  variant('var-bourbon', 'prod-bourbon', 'Standard', 10, 'pack', 60),
  variant('var-oreo', 'prod-oreo', 'Standard', 10, 'pack', 48),
  variant('var-monaco', 'prod-monaco', 'Standard', 10, 'pack', 56),
  variant('var-krackjack', 'prod-krackjack', 'Standard', 10, 'pack', 52),
  variant('var-50-50', 'prod-50-50', 'Standard', 10, 'pack', 50),
];

export const serviceablePincodes: ServiceablePincode[] = [
  {pincode: '458001', deliveryFee: 30, minOrder: 99, isActive: true},
  {pincode: '458002', deliveryFee: 40, minOrder: 149, isActive: true},
];

export const storeSettings: StoreSettings = {
  storeName: 'ShreeJi Store',
  whatsappNumber: '919876543210',
  supportNumber: '+91 98765 43210',
  upiId: 'shreeji@upi',
  codEnabled: true,
  deliveryEnabled: true,
};

export function buildCatalogProducts(sourceProducts = products): CatalogProduct[] {
  return sourceProducts.map((item) => ({
    ...item,
    category: categories.find((category) => category.id === item.categoryId),
    variants: variants.filter((variant) => variant.productId === item.id && variant.isActive),
  }));
}

function product(id: string, categoryId: string, name: string, slug: string, brand?: string): Product {
  return {
    id,
    categoryId,
    name,
    slug,
    brand,
    imageUrl: heroImageUrl,
    isActive: true,
  };
}

function variant(
  id: string,
  productId: string,
  variantName: string,
  price: number,
  unitType: ProductVariant['unitType'],
  stockQty: number,
): ProductVariant {
  return {
    id,
    productId,
    variantName,
    unitType,
    price,
    mrp: price,
    stockQty,
    isActive: true,
  };
}
