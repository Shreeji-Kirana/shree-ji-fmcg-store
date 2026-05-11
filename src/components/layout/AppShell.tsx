import {House, ShoppingBag, Store} from 'lucide-react';
import type React from 'react';
import {Link, NavLink, Outlet} from 'react-router-dom';
import {Button} from '../ui/Button';
import {useCart} from '../../features/cart/CartContext';
import {paths} from '../../app/paths';
import {FloatingCartButton} from '../../features/cart/FloatingCartButton';

interface AppShellProps {
  onOpenCart: () => void;
}

export function AppShell({onOpenCart}: AppShellProps) {
  const {itemCount, subtotal} = useCart();

  return (
    <div className="min-h-dvh overflow-x-hidden bg-[#f7f8f5] text-gray-900">
      <header className="sticky top-0 z-40 border-b border-[#eceee5] bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-5">
          <Link to={paths.store} className="flex min-w-0 items-center gap-2 sm:gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-500 text-accent-900 ring-1 ring-primary-200">
              <Store size={20} />
            </div>
            <div className="min-w-0">
              <p className="truncate text-base font-semibold leading-tight text-accent-900">ShreeJi Store</p>
              <p className="truncate text-[10px] font-semibold uppercase tracking-wide text-primary-800">
                Local FMCG Delivery
              </p>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            <NavItem to={paths.store}>Store</NavItem>
          </nav>

          <Button className="shrink-0 gap-1.5 px-3 py-2 text-sm sm:gap-2 sm:px-4 sm:py-2" onClick={onOpenCart}>
            <ShoppingBag size={17} />
            <span className="hidden sm:inline">₹{subtotal}</span>
            {itemCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-accent-900 px-1 text-[10px] font-black text-white">
                {itemCount}
              </span>
            )}
          </Button>
        </div>
      </header>

      <main className="mx-auto min-h-[calc(100dvh-4rem)] max-w-7xl px-4 py-5 sm:px-5 sm:py-6">
        <Outlet />
      </main>
      <MobileNav />
      <FloatingCartButton />
    </div>
  );
}

function NavItem({to, children}: {to: string; children: React.ReactNode}) {
  return (
    <NavLink
      to={to}
      className={({isActive}) =>
        `rounded-lg px-3 py-2 text-sm font-bold ${isActive ? 'bg-primary-100 text-accent-900' : 'text-gray-500 hover:text-gray-900'}`
      }
    >
      {children}
    </NavLink>
  );
}

function MobileNav() {
  return (
    <nav className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-[#eceee5] bg-white/95 px-5 py-2 backdrop-blur md:hidden">
      <div className="mx-auto grid max-w-md grid-cols-2 gap-2">
        <MobileNavItem to={paths.store} label="Store" icon={<House size={18} />} />
        <MobileNavItem to={paths.cart} label="Cart" icon={<ShoppingBag size={18} />} />
      </div>
    </nav>
  );
}

function MobileNavItem({to, icon, label}: {to: string; icon: React.ReactNode; label: string}) {
  return (
    <NavLink
      to={to}
      className={({isActive}) =>
        `flex h-11 items-center justify-center gap-2 rounded-2xl text-sm font-semibold transition-colors ${
          isActive ? 'bg-[#dff0d0] text-[#1f3a1f]' : 'text-gray-600'
        }`
      }
    >
      {icon}
      <span>{label}</span>
    </NavLink>
  );
}
