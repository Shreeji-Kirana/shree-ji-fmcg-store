import {ArrowRight, MapPin, PackageSearch, Sparkles, Truck} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {Link, useLocation} from 'react-router-dom';
import {Button} from '../../components/ui/Button';
import {CategoryCardSkeleton} from '../../components/skeletons/CategoryCardSkeleton';
import {ProductCardSkeleton} from '../../components/skeletons/ProductCardSkeleton';
import {catalogRepository, getCachedCategories, getCachedProducts} from '../../services/catalog/catalogRepository';
import {
  checkDeliveryAvailability,
  clearSelectedPincode,
  getSelectedPincode,
  saveSelectedPincode,
  type DeliveryAvailability,
} from '../../services/delivery/deliveryService';
import type {CatalogProduct, Category} from '../../types';
import {SectionRow} from '../../features/catalog/SectionRow';
import {paths} from '../../app/paths';

export function StorePage() {
  const location = useLocation();
  const searchTerm = useMemo(() => new URLSearchParams(location.search).get('search')?.trim() ?? '', [location.search]);
  const [categories, setCategories] = useState<Category[]>(() => getCachedCategories() ?? []);
  const [products, setProducts] = useState<CatalogProduct[]>(() => getCachedProducts() ?? []);
  const [searchProducts, setSearchProducts] = useState<CatalogProduct[]>([]);
  const [isCategoryLoading, setIsCategoryLoading] = useState(categories.length === 0);
  const [isProductLoading, setIsProductLoading] = useState(products.length === 0);
  const [isSearchLoading, setIsSearchLoading] = useState(false);
  const [pincode, setPincode] = useState(() => getSelectedPincode() ?? '');
  const [serviceArea, setServiceArea] = useState<DeliveryAvailability | null | undefined>();
  const [isDeliveryChecking, setIsDeliveryChecking] = useState(false);
  const [deliveryError, setDeliveryError] = useState<string | null>(null);

  useEffect(() => {
    setIsCategoryLoading(categories.length === 0);
    void catalogRepository
      .listCategories()
      .then(setCategories)
      .finally(() => setIsCategoryLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const cached = getCachedProducts();
    if (cached) {
      setProducts(cached);
      setIsProductLoading(false);
    } else {
      setIsProductLoading(true);
    }

    void catalogRepository
      .listProducts()
      .then(setProducts)
      .finally(() => setIsProductLoading(false));
  }, []);

  useEffect(() => {
    if (!searchTerm) {
      setSearchProducts([]);
      setIsSearchLoading(false);
      return;
    }

    const cached = getCachedProducts({search: searchTerm});
    if (cached) {
      setSearchProducts(cached);
      setIsSearchLoading(false);
    } else {
      setIsSearchLoading(true);
    }

    void catalogRepository
      .listProducts({search: searchTerm})
      .then(setSearchProducts)
      .finally(() => setIsSearchLoading(false));
  }, [searchTerm]);

  const categorySections = useMemo(() => {
    return categories
      .map((category) => ({
        category,
        products: products
          .filter((product) => product.category?.slug === category.slug || product.categoryId === category.id)
          .slice(0, 12),
      }))
      .filter((section) => section.products.length > 0);
  }, [categories, products]);

  const trendingProducts = useMemo(() => {
    return [...products]
      .sort((left, right) => {
        const leftDiscount = (left.variants[0]?.mrp ?? 0) - (left.variants[0]?.price ?? 0);
        const rightDiscount = (right.variants[0]?.mrp ?? 0) - (right.variants[0]?.price ?? 0);
        return rightDiscount - leftDiscount;
      })
      .slice(0, 12);
  }, [products]);

  const bestSellers = useMemo(() => products.slice(0, 12), [products]);

  async function checkPincode() {
    if (pincode.length !== 6) {
      setServiceArea(null);
      setDeliveryError('Please enter a valid 6-digit pincode.');
      return;
    }

    setIsDeliveryChecking(true);
    setDeliveryError(null);

    const result = await checkDeliveryAvailability(pincode);
    setIsDeliveryChecking(false);

    if (result.isAvailable && result.data) {
      saveSelectedPincode(result.data.pincode);
      setPincode(result.data.pincode);
      setServiceArea(result.data);
      return;
    }

    clearSelectedPincode();
    setServiceArea(null);
    setDeliveryError(result.error);
  }

  return (
    <div className="space-y-7 pb-24 sm:space-y-8 lg:space-y-12 lg:pb-12">
      <section className="grid gap-4 rounded-card border border-line bg-surface p-4 shadow-card sm:p-6 lg:grid-cols-[minmax(0,1fr)_minmax(19rem,360px)] lg:p-7">
        <div className="flex min-h-[260px] flex-col justify-between overflow-hidden rounded-card bg-primary-50 p-5 text-accent-900 sm:min-h-[300px] sm:p-7">
          <div className="max-w-2xl space-y-4">
            <div className="inline-flex max-w-full items-center gap-2 rounded-full bg-surface px-3 py-1.5 text-xs font-semibold text-primary-900 ring-1 ring-primary-100">
              <Truck size={14} />
              <span className="truncate">Same-day local delivery</span>
            </div>
            <div>
              <h1 className="max-w-xl text-3xl font-bold leading-tight text-accent-900 sm:text-4xl lg:text-5xl">
                Fresh groceries for your daily store run
              </h1>
              <p className="mt-3 max-w-xl text-sm font-medium leading-6 text-accent-700 sm:text-base">
                Browse nearby kirana essentials by department, from fresh produce to snacks, hygiene, and household staples.
              </p>
            </div>
          </div>
          <div className="mt-8 flex flex-wrap gap-2 text-xs font-semibold text-accent-700">
            <span className="rounded-full bg-surface px-3 py-1.5 ring-1 ring-line">Fast delivery</span>
            <span className="rounded-full bg-surface px-3 py-1.5 ring-1 ring-line">Fresh stock</span>
            <span className="rounded-full bg-surface px-3 py-1.5 ring-1 ring-line">Local prices</span>
          </div>
        </div>

        <div className="rounded-card border border-line bg-accent-50 p-4 text-accent-900">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-button bg-primary-100 text-primary-800">
              <MapPin size={20} />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-semibold">Check Delivery</h2>
              <p className="text-xs font-semibold text-accent-500">Currently serving selected pincodes.</p>
            </div>
          </div>
          <div className="mt-4 flex flex-col gap-2 min-[380px]:flex-row">
            <input
              className="min-w-0 flex-1 rounded-button border border-line bg-surface px-3 py-2.5 text-sm font-semibold outline-none transition-colors focus:border-primary-500"
              value={pincode}
              inputMode="numeric"
              maxLength={6}
              placeholder="458001"
              onChange={(event) => {
                setPincode(event.target.value.replace(/\D/g, '').slice(0, 6));
                setServiceArea(undefined);
                setDeliveryError(null);
              }}
            />
            <Button className="min-[380px]:w-auto" onClick={checkPincode} disabled={isDeliveryChecking}>
              {isDeliveryChecking ? 'Checking...' : 'Verify'}
            </Button>
          </div>
          {serviceArea !== undefined && (
            <p className={`mt-3 text-xs font-bold ${serviceArea ? 'text-green-700' : 'text-red-600'}`}>
              {serviceArea
                ? `Delivery available. Fee ₹${serviceArea.deliveryFee}, min order ₹${serviceArea.minOrder}.`
                : deliveryError ?? 'Delivery is not available for this pincode yet.'}
            </p>
          )}
          {serviceArea === undefined && deliveryError && <p className="mt-3 text-xs font-bold text-red-600">{deliveryError}</p>}
        </div>
      </section>

      <section id="categories" className="space-y-4 scroll-mt-28">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-accent-900 sm:text-xl">Shop by category</h2>
            <p className="text-sm font-medium text-accent-500">Department-style browsing, no homepage filtering.</p>
          </div>
          <Link to="/#all-categories" className="hidden items-center gap-1 text-sm font-semibold text-primary-800 sm:inline-flex">
            View all
            <ArrowRight size={16} />
          </Link>
        </div>

        {isCategoryLoading ? (
          <div className="grid grid-cols-4 gap-3 sm:grid-cols-6 lg:grid-cols-8">
            {Array.from({length: 8}).map((_, index) => (
              <CategoryCardSkeleton key={index} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-3 sm:grid-cols-6 lg:grid-cols-8">
            {categories.slice(0, 12).map((category) => (
              <Link
                key={category.id}
                to={paths.category(category.slug)}
                className="group min-w-0 rounded-card border border-line bg-surface p-2 text-center shadow-card transition-all hover:border-primary-300 hover:shadow-card-hover"
              >
                <CategoryVisual category={category} />
                <p className="mt-2 line-clamp-2 text-xs font-semibold leading-4 text-accent-800 group-hover:text-accent-900">
                  {category.name}
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>

      {searchTerm && (
        <section id="search" className="scroll-mt-28">
          {isSearchLoading ? (
            <LoadingRow title={`Search results for "${searchTerm}"`} />
          ) : (
            <SectionRow title={`Search results for "${searchTerm}"`} products={searchProducts.slice(0, 12)} />
          )}
        </section>
      )}

      {isProductLoading ? (
        <div className="space-y-3">
          <div className="h-7 w-48 rounded-full bg-accent-200" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {Array.from({length: 6}).map((_, index) => (
              <ProductCardSkeleton key={index} />
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-7 sm:space-y-8 lg:space-y-12">
          {categorySections.slice(0, 5).map(({category, products}) => (
            <SectionRow key={category.id} title={category.name} products={products} viewAllHref={paths.category(category.slug)} />
          ))}
          <SectionRow title="Trending Now" products={trendingProducts} />
          <SectionRow title="Best Sellers" products={bestSellers} />
        </div>
      )}

      <section id="all-categories" className="scroll-mt-28 rounded-card border border-line bg-surface p-4 shadow-card sm:p-5">
        <div className="flex items-center gap-2">
          <PackageSearch size={20} className="text-primary-800" />
          <h2 className="text-lg font-semibold text-accent-900">All categories</h2>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {categories.map((category) => (
            <Link
              key={category.id}
              to={paths.category(category.slug)}
              className="flex items-center justify-between gap-3 rounded-button border border-line px-3 py-2.5 text-sm font-semibold text-accent-700 hover:border-primary-300 hover:bg-primary-50 hover:text-accent-900"
            >
              <span className="truncate">{category.name}</span>
              <ArrowRight size={15} className="shrink-0" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

function CategoryVisual({category}: {category: Category}) {
  if (category.imageUrl) {
    return (
      <span className="mx-auto block aspect-square w-full max-w-[64px] overflow-hidden rounded-button bg-accent-100 p-2">
        <img
          src={category.imageUrl}
          alt=""
          className="h-full w-full object-contain"
          loading="lazy"
          decoding="async"
        />
      </span>
    );
  }

  return (
    <span className="mx-auto flex aspect-square w-full max-w-[64px] items-center justify-center rounded-button bg-primary-50 text-primary-800">
      <Sparkles size={22} />
    </span>
  );
}

function LoadingRow({title}: {title: string}) {
  return (
    <div className="space-y-3">
      <h2 className="text-lg font-semibold text-accent-900">{title}</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {Array.from({length: 6}).map((_, index) => (
          <ProductCardSkeleton key={index} />
        ))}
      </div>
    </div>
  );
}
