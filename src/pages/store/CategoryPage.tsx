import {ArrowLeft, ChevronDown, Filter, SlidersHorizontal, X} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {Link, useParams} from 'react-router-dom';
import {Button} from '../../components/ui/Button';
import {ProductCardSkeleton} from '../../components/skeletons/ProductCardSkeleton';
import {ProductGrid} from '../../features/catalog/ProductGrid';
import {paths} from '../../app/paths';
import {catalogRepository, getCachedCategories, getCachedProducts} from '../../services/catalog/catalogRepository';
import type {CatalogProduct, Category} from '../../types';

type SortMode = 'featured' | 'price-low' | 'price-high' | 'name';

export function CategoryPage() {
  const {slug = ''} = useParams();
  const [categories, setCategories] = useState<Category[]>(() => getCachedCategories() ?? []);
  const [products, setProducts] = useState<CatalogProduct[]>(() => getCachedProducts({categorySlug: slug}) ?? []);
  const [isCategoryLoading, setIsCategoryLoading] = useState(categories.length === 0);
  const [isProductLoading, setIsProductLoading] = useState(products.length === 0);
  const [sortMode, setSortMode] = useState<SortMode>('featured');
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  useEffect(() => {
    setIsCategoryLoading(categories.length === 0);
    void catalogRepository
      .listCategories()
      .then(setCategories)
      .finally(() => setIsCategoryLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const cached = getCachedProducts({categorySlug: slug});
    if (cached) {
      setProducts(cached);
      setIsProductLoading(false);
    } else {
      setIsProductLoading(true);
    }

    void catalogRepository
      .listProducts({categorySlug: slug})
      .then(setProducts)
      .finally(() => setIsProductLoading(false));
  }, [slug]);

  const activeCategory = useMemo(() => categories.find((category) => category.slug === slug), [categories, slug]);
  const sortedProducts = useMemo(() => sortProducts(products, sortMode), [products, sortMode]);

  return (
    <div className="pb-24 lg:pb-12">
      <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-accent-500">
        <Link to={paths.store} className="inline-flex items-center gap-1 hover:text-accent-900">
          <ArrowLeft size={16} />
          Store
        </Link>
        <span>/</span>
        <span className="truncate text-accent-800">{activeCategory?.name ?? 'Category'}</span>
      </div>

      <div className="grid gap-5 lg:grid-cols-[240px_minmax(0,1fr)] xl:grid-cols-[268px_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <div className="sticky top-32 rounded-card border border-line bg-surface p-4 shadow-card">
            <CategorySidebar categories={categories} activeSlug={slug} isLoading={isCategoryLoading} />
          </div>
        </aside>

        <main className="min-w-0 space-y-4">
          <section className="rounded-card border border-line bg-surface p-4 shadow-card sm:p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase text-primary-800">Department</p>
                <h1 className="mt-1 truncate text-2xl font-bold text-accent-900 sm:text-3xl">
                  {activeCategory?.name ?? 'Category'}
                </h1>
                <p className="mt-1 text-sm font-medium text-accent-500">{products.length} products available</p>
              </div>
              <SortControl sortMode={sortMode} setSortMode={setSortMode} />
            </div>
          </section>

          <div className="sticky top-[4.75rem] z-20 flex gap-2 rounded-card border border-line bg-surface/95 p-2 shadow-card backdrop-blur lg:hidden">
            <Button variant="outline" className="h-10 flex-1 rounded-button text-sm" onClick={() => setIsFilterOpen(true)}>
              <Filter size={16} />
              Filters
            </Button>
            <label className="relative flex flex-1 items-center">
              <SlidersHorizontal className="pointer-events-none absolute left-3 text-accent-500" size={16} />
              <select
                value={sortMode}
                onChange={(event) => setSortMode(event.target.value as SortMode)}
                className="h-10 w-full appearance-none rounded-button border border-line bg-surface pl-9 pr-8 text-sm font-semibold outline-none focus:border-primary-500"
                aria-label="Sort products"
              >
                <SortOptions />
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 text-accent-500" size={16} />
            </label>
          </div>

          {isProductLoading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {Array.from({length: 10}).map((_, index) => (
                <ProductCardSkeleton key={index} />
              ))}
            </div>
          ) : (
            <ProductGrid products={sortedProducts} />
          )}
        </main>
      </div>

      {isFilterOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button className="absolute inset-0 bg-accent-900/45" onClick={() => setIsFilterOpen(false)} aria-label="Close filters" />
          <aside className="absolute inset-y-0 left-0 flex h-dvh w-full max-w-sm flex-col bg-surface shadow-2xl">
            <header className="flex items-center justify-between border-b border-line px-4 py-3">
              <div className="flex items-center gap-2">
                <Filter size={18} className="text-primary-800" />
                <h2 className="text-base font-semibold text-accent-900">Filters</h2>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setIsFilterOpen(false)} aria-label="Close filters">
                <X size={20} />
              </Button>
            </header>
            <div className="flex-1 overflow-y-auto p-4">
              <CategorySidebar
                categories={categories}
                activeSlug={slug}
                isLoading={isCategoryLoading}
                onSelect={() => setIsFilterOpen(false)}
              />
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

function CategorySidebar({
  categories,
  activeSlug,
  isLoading,
  onSelect,
}: {
  categories: Category[];
  activeSlug: string;
  isLoading: boolean;
  onSelect?: () => void;
}) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-sm font-semibold text-accent-900">Departments</h2>
        <p className="mt-1 text-xs font-medium text-accent-500">Switch categories without returning home.</p>
      </div>
      <div className="grid gap-1.5">
        {isLoading
          ? Array.from({length: 8}).map((_, index) => (
              <div key={index} className="h-10 rounded-button bg-accent-100" />
            ))
          : categories.map((category) => (
              <Link
                key={category.id}
                to={paths.category(category.slug)}
                onClick={onSelect}
                className={`rounded-button px-3 py-2.5 text-sm font-semibold transition-colors ${
                  category.slug === activeSlug
                    ? 'bg-primary-100 text-accent-900'
                    : 'text-accent-600 hover:bg-accent-100 hover:text-accent-900'
                }`}
              >
                {category.name}
              </Link>
            ))}
      </div>
    </div>
  );
}

function SortControl({
  sortMode,
  setSortMode,
}: {
  sortMode: SortMode;
  setSortMode: (sortMode: SortMode) => void;
}) {
  return (
    <label className="relative hidden w-full max-w-[220px] items-center lg:flex">
      <SlidersHorizontal className="pointer-events-none absolute left-3 text-accent-500" size={16} />
      <select
        value={sortMode}
        onChange={(event) => setSortMode(event.target.value as SortMode)}
        className="h-10 w-full appearance-none rounded-button border border-line bg-surface pl-9 pr-8 text-sm font-semibold outline-none focus:border-primary-500"
        aria-label="Sort products"
      >
        <SortOptions />
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 text-accent-500" size={16} />
    </label>
  );
}

function SortOptions() {
  return (
    <>
      <option value="featured">Featured</option>
      <option value="price-low">Price: Low to high</option>
      <option value="price-high">Price: High to low</option>
      <option value="name">Name</option>
    </>
  );
}

function sortProducts(products: CatalogProduct[], sortMode: SortMode) {
  const nextProducts = [...products];

  if (sortMode === 'price-low') {
    return nextProducts.sort((left, right) => (left.variants[0]?.price ?? 0) - (right.variants[0]?.price ?? 0));
  }

  if (sortMode === 'price-high') {
    return nextProducts.sort((left, right) => (right.variants[0]?.price ?? 0) - (left.variants[0]?.price ?? 0));
  }

  if (sortMode === 'name') {
    return nextProducts.sort((left, right) => left.name.localeCompare(right.name));
  }

  return nextProducts;
}
