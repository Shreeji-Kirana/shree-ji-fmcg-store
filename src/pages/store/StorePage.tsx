import {MapPin, Search, Truck} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {Button} from '../../components/ui/Button';
import {CategoryCardSkeleton} from '../../components/skeletons/CategoryCardSkeleton';
import {ProductCardSkeleton} from '../../components/skeletons/ProductCardSkeleton';
import {catalogRepository, getCachedCategories, getCachedProducts} from '../../services/catalog/catalogRepository';
import type {CatalogProduct, Category, ServiceablePincode} from '../../types';
import {ProductGrid} from '../../features/catalog/ProductGrid';

export function StorePage() {
  const [categories, setCategories] = useState<Category[]>(() => getCachedCategories() ?? []);
  const [products, setProducts] = useState<CatalogProduct[]>(() => getCachedProducts() ?? []);
  const [isCategoryLoading, setIsCategoryLoading] = useState(categories.length === 0);
  const [isProductLoading, setIsProductLoading] = useState(products.length === 0);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [search, setSearch] = useState('');
  const [pincode, setPincode] = useState('');
  const [serviceArea, setServiceArea] = useState<ServiceablePincode | null | undefined>();

  useEffect(() => {
    setIsCategoryLoading(categories.length === 0);
    void catalogRepository
      .listCategories()
      .then(setCategories)
      .finally(() => setIsCategoryLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const cached = getCachedProducts({categorySlug: selectedCategory || undefined, search});
    if (cached) {
      setProducts(cached);
      setIsProductLoading(false);
    } else {
      setIsProductLoading(true);
    }

    void catalogRepository
      .listProducts({categorySlug: selectedCategory || undefined, search})
      .then(setProducts)
      .finally(() => setIsProductLoading(false));
  }, [selectedCategory, search]);

  const activeCategoryName = useMemo(() => {
    return categories.find((category) => category.slug === selectedCategory)?.name ?? 'All Products';
  }, [categories, selectedCategory]);

  async function checkPincode() {
    if (pincode.length !== 6) {
      setServiceArea(null);
      return;
    }

    setServiceArea(await catalogRepository.getServiceablePincode(pincode));
  }

  return (
    <div className="space-y-7 bg-[#f7f8f5] pb-24 sm:space-y-8">
      <section className="grid gap-4 rounded-3xl border border-[#e9eadf] bg-[#f4f7ec] p-5 text-accent-900 shadow-[0_6px_20px_rgba(31,41,55,0.06)] sm:p-6 md:grid-cols-[minmax(0,1fr)_minmax(18rem,340px)]">
        <div className="space-y-4 self-center">
          <div className="inline-flex max-w-full items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-accent-900 ring-1 ring-[#e9eadf]">
            <Truck size={14} />
            <span className="truncate">Same-day local delivery</span>
          </div>
          <div>
            <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">Fresh Groceries In Minutes</h1>
            <p className="mt-3 max-w-xl text-sm font-medium leading-6 text-accent-700 sm:text-base">
              Daily kirana, FMCG, beverages, biscuits, cleaning products, and household essentials for nearby Mandsaur areas.
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-4 text-gray-950 ring-1 ring-[#eff0e8]">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-700">
              <MapPin size={20} />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-semibold">Check Delivery</h2>
              <p className="text-xs font-semibold text-gray-500">Currently serving selected pincodes.</p>
            </div>
          </div>
          <div className="mt-4 flex flex-col gap-2 min-[380px]:flex-row">
            <input
              className="min-w-0 flex-1 rounded-xl border border-[#e3e5dc] px-3 py-2.5 font-semibold outline-none transition-colors focus:border-primary-500"
              value={pincode}
              inputMode="numeric"
              maxLength={6}
              placeholder="458001"
              onChange={(event) => {
                setPincode(event.target.value.replace(/\D/g, '').slice(0, 6));
                setServiceArea(undefined);
              }}
            />
            <Button className="min-[380px]:w-auto" onClick={checkPincode}>
              Verify
            </Button>
          </div>
          {serviceArea !== undefined && (
            <p className={`mt-3 text-xs font-bold ${serviceArea ? 'text-green-700' : 'text-red-600'}`}>
              {serviceArea
                ? `Delivery available. Fee ₹${serviceArea.deliveryFee}, min order ₹${serviceArea.minOrder}.`
                : 'Delivery is not available for this pincode yet.'}
            </p>
          )}
        </div>
      </section>

      <section className="space-y-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0">
            <h2 className="break-words text-[1.75rem] font-bold leading-tight tracking-tight text-accent-900">{activeCategoryName}</h2>
            <p className="text-sm font-medium text-gray-500">{products.length} products available</p>
          </div>
          <div className="relative w-full md:max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              className="w-full rounded-2xl border border-[#e3e5dc] bg-white py-3 pl-10 pr-3 text-sm font-medium outline-none transition-colors focus:border-primary-500"
              placeholder="Search products"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>

        <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
          {isCategoryLoading ? (
            Array.from({length: 5}).map((_, index) => <CategoryCardSkeleton key={index} />)
          ) : (
            <>
              <button
                className={`shrink-0 rounded-2xl px-4 py-2.5 text-sm font-semibold ${
                  selectedCategory === '' ? 'bg-[#dff0d0] text-[#1f3a1f]' : 'bg-white text-gray-600 ring-1 ring-[#eceee5]'
                }`}
                onClick={() => setSelectedCategory('')}
              >
                All
              </button>
              {categories.map((category) => (
                <button
                  key={category.id}
                  className={`shrink-0 rounded-2xl px-4 py-2.5 text-sm font-semibold ${
                    selectedCategory === category.slug
                      ? 'bg-[#dff0d0] text-[#1f3a1f]'
                      : 'bg-white text-gray-600 ring-1 ring-[#eceee5]'
                  }`}
                  onClick={() => setSelectedCategory(category.slug)}
                >
                  {category.name}
                </button>
              ))}
            </>
          )}
        </div>

        {isProductLoading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
            {Array.from({length: 8}).map((_, index) => (
              <ProductCardSkeleton key={index} />
            ))}
          </div>
        ) : (
          <ProductGrid products={products} />
        )}
      </section>
    </div>
  );
}
