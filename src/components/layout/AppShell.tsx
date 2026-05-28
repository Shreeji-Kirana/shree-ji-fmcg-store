import {
  ArrowRight,
  Grid3X3,
  Home,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import shreejiLogo from '../../assets/images/shreejilogo.png';
import type React from 'react';
import {useEffect, useMemo, useState} from 'react';
import {Link, NavLink, Outlet, useNavigate} from 'react-router-dom';
import {Button} from '../ui/Button';
import {ProductImage} from '../catalog/ProductImage';
import {useCart} from '../../features/cart/CartContext';
import {paths} from '../../app/paths';
import {FloatingCartButton} from '../../features/cart/FloatingCartButton';
import {WhatsAppSupportButton} from '../../features/support/WhatsAppSupportButton';
import {Footer} from './Footer';
import {catalogRepository, getCachedCategories} from '../../services/catalog/catalogRepository';
import type {CatalogProduct, Category, StoreSettings} from '../../types';

interface AppShellProps {
  onOpenCart: () => void;
}

type SearchItem =
  | {type: 'product'; id: string; label: string; meta?: string; href: string; imageUrl?: string}
  | {type: 'category'; id: string; label: string; href: string}
  | {type: 'term'; id: string; label: string};

const recentSearchesKey = 'shreeji:recent-searches';

export function AppShell({onOpenCart}: AppShellProps) {
  const {itemCount, subtotal} = useCart();
  const [categories, setCategories] = useState<Category[]>(() => getCachedCategories() ?? []);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [storeSettings, setStoreSettings] = useState<StoreSettings | null>(null);

  useEffect(() => {
    void catalogRepository.listCategories().then(setCategories);
    void catalogRepository.getStoreSettings().then(setStoreSettings).catch(() => {});
  }, []);

  return (
    <div className="min-h-dvh overflow-x-hidden bg-page text-accent-900">
      <header className="sticky top-0 z-40 border-b border-brand-700/50 bg-brand-800/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <Logo />

          <StoreSearch categories={categories} className="hidden flex-1 lg:block" />

          <div className="flex shrink-0 items-center gap-2">
            <Button variant="ghost" size="icon" className="hidden h-10 w-10 rounded-button text-white/70 hover:bg-white/10 hover:text-white lg:inline-flex" aria-label="Account">
              <User size={19} />
            </Button>
            <Button className="h-10 shrink-0 gap-1.5 rounded-button px-3 text-sm font-bold sm:gap-2" onClick={onOpenCart}>
              <ShoppingBag size={17} />
              <span className="hidden sm:inline">₹{subtotal}</span>
              {itemCount > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-900 px-1 text-[10px] font-black text-primary-400">
                  {itemCount}
                </span>
              )}
            </Button>
          </div>
        </div>

        <nav className="hidden border-t border-brand-700/50 lg:block">
          <div className="no-scrollbar mx-auto flex h-11 max-w-7xl items-center gap-5 overflow-x-auto px-6">
            <NavItem to={paths.store}>Home</NavItem>
            {categories.slice(0, 9).map((category) => (
              <NavItem key={category.id} to={paths.category(category.slug)}>
                {category.name}
              </NavItem>
            ))}
          </div>
        </nav>
      </header>

      <main className="mx-auto min-h-[calc(100dvh-4rem)] max-w-7xl px-4 py-5 sm:px-6 sm:py-6 lg:min-h-[calc(100dvh-7rem)] lg:py-8">
        <Outlet />
      </main>

      <Footer storeName={storeSettings?.storeName} whatsappNumber={storeSettings?.whatsappNumber} />

      <MobileNav itemCount={itemCount} onOpenSearch={() => setIsMobileSearchOpen(true)} />
      <FloatingCartButton />
      <WhatsAppSupportButton whatsappNumber={storeSettings?.whatsappNumber ?? ''} />

      {isMobileSearchOpen && (
        <div className="fixed inset-0 z-50 bg-brand-900/70 p-4 pt-16 lg:hidden">
          <div className="mx-auto max-w-lg rounded-card bg-surface p-3 shadow-2xl">
            <div className="mb-3 flex items-center justify-between gap-3 px-1">
              <h2 className="text-base font-semibold text-accent-900">Search store</h2>
              <Button variant="ghost" size="icon" className="h-9 w-9 rounded-button" onClick={() => setIsMobileSearchOpen(false)} aria-label="Close search">
                <X size={20} />
              </Button>
            </div>
            <StoreSearch categories={categories} autoFocus onNavigate={() => setIsMobileSearchOpen(false)} />
          </div>
        </div>
      )}
    </div>
  );
}

function Logo() {
  return (
    <Link to={paths.store} className="flex min-w-0 items-center gap-2.5 sm:gap-3">
      <img
        src={shreejiLogo}
        alt="ShreeJi Store"
        className="h-11 w-11 shrink-0 rounded-full object-cover ring-2 ring-primary-400/60"
      />
      <div className="min-w-0">
        <p className="truncate text-base font-bold leading-tight text-white">ShreeJi Store</p>
        <p className="hidden truncate text-[10px] font-semibold uppercase tracking-wide text-primary-400 sm:block">
          FMCG · किराना एवं जनरल स्टोर
        </p>
      </div>
    </Link>
  );
}

const NavItem: React.FC<{to: string; children: React.ReactNode}> = ({to, children}) => {
  return (
    <NavLink
      to={to}
      className={({isActive}) =>
        `whitespace-nowrap text-sm font-semibold transition-colors ${
          isActive ? 'text-primary-400' : 'text-white/65 hover:text-white'
        }`
      }
    >
      {children}
    </NavLink>
  );
};

function MobileNav({itemCount, onOpenSearch}: {itemCount: number; onOpenSearch: () => void}) {
  return (
    <nav className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 px-3 py-2 backdrop-blur lg:hidden">
      <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
        <MobileNavItem to={paths.store} label="Home" icon={<Home size={18} />} />
        <MobileNavItem to="/#categories" label="Categories" icon={<Grid3X3 size={18} />} />
        <button
          type="button"
          className="flex h-12 flex-col items-center justify-center gap-1 rounded-button text-[11px] font-semibold text-accent-600"
          onClick={onOpenSearch}
        >
          <Search size={18} />
          <span>Search</span>
        </button>
        <MobileNavItem to={paths.cart} label="Cart" icon={<CartIcon itemCount={itemCount} />} />
        <MobileNavItem to="/#profile" label="Profile" icon={<User size={18} />} />
      </div>
    </nav>
  );
}

function CartIcon({itemCount}: {itemCount: number}) {
  return (
    <span className="relative">
      <ShoppingBag size={18} />
      {itemCount > 0 && (
        <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary-500 px-1 text-[9px] font-black text-accent-900">
          {itemCount}
        </span>
      )}
    </span>
  );
}

function MobileNavItem({to, icon, label}: {to: string; icon: React.ReactNode; label: string}) {
  return (
    <NavLink
      to={to}
      className={({isActive}) =>
        `flex h-12 flex-col items-center justify-center gap-1 rounded-button text-[11px] font-semibold transition-colors ${
          isActive ? 'bg-primary-100 text-accent-900' : 'text-accent-600'
        }`
      }
    >
      {icon}
      <span>{label}</span>
    </NavLink>
  );
}

function StoreSearch({
  categories,
  className = '',
  autoFocus = false,
  onNavigate,
}: {
  categories: Category[];
  className?: string;
  autoFocus?: boolean;
  onNavigate?: () => void;
}) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(autoFocus);
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    try {
      setRecentSearches(JSON.parse(localStorage.getItem(recentSearchesKey) ?? '[]'));
    } catch {
      setRecentSearches([]);
    }
  }, []);

  useEffect(() => {
    const trimmedQuery = query.trim();
    if (trimmedQuery.length < 2) {
      setProducts([]);
      return;
    }

    let isCurrent = true;
    void catalogRepository.listProducts({search: trimmedQuery}).then((result) => {
      if (isCurrent) {
        setProducts(result.slice(0, 6));
      }
    });

    return () => {
      isCurrent = false;
    };
  }, [query]);

  const searchItems = useMemo<SearchItem[]>(() => {
    const trimmedQuery = query.trim();

    if (trimmedQuery.length >= 2) {
      const categoryMatches = categories
        .filter((category) => category.name.toLowerCase().includes(trimmedQuery.toLowerCase()))
        .slice(0, 4)
        .map((category) => ({
          type: 'category' as const,
          id: `category:${category.id}`,
          label: category.name,
          href: paths.category(category.slug),
        }));

      return [
        ...products.map((product) => ({
          type: 'product' as const,
          id: `product:${product.id}`,
          label: product.name,
          meta: product.category?.name ?? product.brand,
          href: product.category?.slug ? paths.category(product.category.slug) : paths.store,
          imageUrl: product.imageUrl,
        })),
        ...categoryMatches,
        {type: 'term' as const, id: `term:${trimmedQuery}`, label: trimmedQuery},
      ];
    }

    const recentItems = recentSearches.slice(0, 4).map((term) => ({type: 'term' as const, id: `recent:${term}`, label: term}));
    const trendingItems = categories.slice(0, 4).map((category) => ({
      type: 'category' as const,
      id: `trending:${category.id}`,
      label: category.name,
      href: paths.category(category.slug),
    }));

    return [...recentItems, ...trendingItems];
  }, [categories, products, query, recentSearches]);

  useEffect(() => {
    setActiveIndex(0);
  }, [searchItems.length]);

  function saveRecent(term: string) {
    const nextSearches = [term, ...recentSearches.filter((recent) => recent.toLowerCase() !== term.toLowerCase())].slice(0, 6);
    setRecentSearches(nextSearches);
    localStorage.setItem(recentSearchesKey, JSON.stringify(nextSearches));
  }

  function selectItem(item: SearchItem) {
    if (item.type === 'term') {
      saveRecent(item.label);
      navigate(`${paths.store}?search=${encodeURIComponent(item.label)}#search`);
    } else {
      if (item.type === 'product') {
        saveRecent(item.label);
      }
      navigate(item.href);
    }

    setQuery('');
    setIsOpen(false);
    onNavigate?.();
  }

  return (
    <div className={`relative ${className}`}>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-accent-500" size={18} />
        <input
          autoFocus={autoFocus}
          className="h-11 w-full rounded-button border border-line bg-accent-50 py-2 pl-10 pr-3 text-sm font-medium outline-none transition-colors placeholder:text-accent-500 focus:border-primary-500 focus:bg-surface"
          placeholder="Search products, brands, departments"
          value={query}
          onFocus={() => setIsOpen(true)}
          onChange={(event) => {
            setQuery(event.target.value);
            setIsOpen(true);
          }}
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown') {
              event.preventDefault();
              setActiveIndex((index) => Math.min(index + 1, Math.max(searchItems.length - 1, 0)));
            } else if (event.key === 'ArrowUp') {
              event.preventDefault();
              setActiveIndex((index) => Math.max(index - 1, 0));
            } else if (event.key === 'Enter') {
              event.preventDefault();
              const item = searchItems[activeIndex] ?? (query.trim() ? {type: 'term' as const, id: 'current-query', label: query.trim()} : null);
              if (item) selectItem(item);
            } else if (event.key === 'Escape') {
              setIsOpen(false);
            }
          }}
        />
      </div>

      {isOpen && searchItems.length > 0 && (
        <div className="absolute left-0 right-0 top-[calc(100%+0.5rem)] z-50 overflow-hidden rounded-card border border-line bg-surface shadow-2xl">
          <div className="max-h-[70dvh] overflow-y-auto p-2">
            <p className="px-2 pb-1 pt-1 text-xs font-semibold uppercase text-accent-500">
              {query.trim().length >= 2 ? 'Suggestions' : recentSearches.length > 0 ? 'Recent and trending' : 'Trending'}
            </p>
            {searchItems.map((item, index) => (
              <button
                key={item.id}
                type="button"
                className={`flex w-full items-center justify-between gap-3 rounded-button px-3 py-2.5 text-left text-sm transition-colors ${
                  activeIndex === index ? 'bg-primary-50 text-accent-900' : 'text-accent-700 hover:bg-accent-100'
                }`}
                onMouseEnter={() => setActiveIndex(index)}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => selectItem(item)}
              >
                <span className="flex min-w-0 items-center gap-3">
                  {item.type === 'product' && (
                    <span className="block aspect-square h-11 w-11 shrink-0 overflow-hidden rounded-button bg-accent-100 p-1">
                      <ProductImage
                        src={item.imageUrl}
                        alt={item.label}
                        label={item.label}
                        className="h-full w-full object-contain"
                      />
                    </span>
                  )}
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{item.label}</span>
                    {'meta' in item && item.meta && <span className="block truncate text-xs font-medium text-accent-500">{item.meta}</span>}
                  </span>
                </span>
                <ArrowRight size={15} className="shrink-0 text-accent-500" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
