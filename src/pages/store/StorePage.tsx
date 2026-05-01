import {MapPin, Search, Truck} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {Button} from '../../components/ui/Button';
import {catalogRepository} from '../../services/catalog/catalogRepository';
import type {CatalogProduct, Category, ServiceablePincode} from '../../types';
import {ProductGrid} from '../../features/catalog/ProductGrid';

export function StorePage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [search, setSearch] = useState('');
  const [pincode, setPincode] = useState('');
  const [serviceArea, setServiceArea] = useState<ServiceablePincode | null | undefined>();

  useEffect(() => {
    void catalogRepository.listCategories().then(setCategories);
  }, []);

  useEffect(() => {
    void catalogRepository
      .listProducts({categorySlug: selectedCategory || undefined, search})
      .then(setProducts);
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
    <div className="space-y-6 pb-6 sm:space-y-8">
      <section className="grid gap-4 rounded-xl border border-primary-200 bg-primary-100 p-4 text-accent-900 shadow-sm sm:rounded-2xl sm:p-6 md:grid-cols-[minmax(0,1fr)_minmax(18rem,340px)] md:gap-5 lg:p-8">
        <div className="space-y-4 self-center">
          <div className="inline-flex max-w-full items-center gap-2 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-accent-900 shadow-sm ring-1 ring-primary-200 sm:text-xs">
            <Truck size={14} />
            <span className="truncate">Same-day local delivery</span>
          </div>
          <div>
            <h1 className="text-3xl font-black leading-tight sm:text-4xl lg:text-5xl">ShreeJi Store</h1>
            <p className="mt-3 max-w-xl text-sm font-medium leading-6 text-accent-700 sm:text-base">
              Daily kirana, FMCG, beverages, biscuits, cleaning products, and household essentials for nearby Mandsaur areas.
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-white p-4 text-gray-950">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-700">
              <MapPin size={20} />
            </div>
            <div className="min-w-0">
              <h2 className="font-black">Check Delivery</h2>
              <p className="text-xs font-semibold text-gray-500">Currently serving selected pincodes.</p>
            </div>
          </div>
          <div className="mt-4 flex flex-col gap-2 min-[380px]:flex-row">
            <input
              className="min-w-0 flex-1 rounded-xl border-2 border-gray-100 px-3 py-2 font-bold outline-none focus:border-primary-600"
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

      <section className="space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0">
            <h2 className="break-words text-2xl font-black">{activeCategoryName}</h2>
            <p className="text-sm font-medium text-gray-500">{products.length} products available</p>
          </div>
          <div className="relative w-full md:max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              className="w-full rounded-xl border-2 border-gray-100 bg-white py-2.5 pl-10 pr-3 font-semibold outline-none focus:border-primary-600"
              placeholder="Search products"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>

        <div className="no-scrollbar -mx-3 flex gap-2 overflow-x-auto px-3 pb-2 sm:mx-0 sm:px-0">
          <button
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-black ${selectedCategory === '' ? 'bg-primary-500 text-accent-900' : 'bg-white text-gray-600'}`}
            onClick={() => setSelectedCategory('')}
          >
            All
          </button>
          {categories.map((category) => (
            <button
              key={category.id}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-black ${
                selectedCategory === category.slug ? 'bg-primary-500 text-accent-900' : 'bg-white text-gray-600'
              }`}
              onClick={() => setSelectedCategory(category.slug)}
            >
              {category.name}
            </button>
          ))}
        </div>

        <ProductGrid products={products} />
      </section>
    </div>
  );
}
