import {ShoppingBag, Store} from 'lucide-react';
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
    <div className="min-h-dvh overflow-x-hidden bg-gray-50 text-gray-950">
      <header className="sticky top-0 z-40 border-b border-primary-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-3 sm:h-16 sm:px-4">
          <Link to={paths.store} className="flex min-w-0 items-center gap-2 sm:gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-500 text-accent-900 ring-1 ring-primary-200 sm:h-10 sm:w-10 sm:rounded-xl">
              <Store size={20} />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-black leading-tight text-accent-900 sm:text-base">ShreeJi Store</p>
              <p className="truncate text-[9px] font-bold uppercase tracking-wide text-primary-800 sm:text-[10px] sm:tracking-widest">
                Local FMCG Delivery
              </p>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            <NavItem to={paths.store}>Store</NavItem>
          </nav>

          <Button className="shrink-0 gap-1.5 px-3 py-2 text-sm sm:gap-2 sm:px-5 sm:py-2.5 sm:text-base" onClick={onOpenCart}>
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

      <main className="mx-auto min-h-[calc(100dvh-3.5rem)] max-w-7xl px-3 py-4 sm:px-4 sm:py-6">
        <Outlet />
      </main>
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
