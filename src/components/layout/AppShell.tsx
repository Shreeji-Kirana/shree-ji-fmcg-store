import {ShoppingBag, Store} from 'lucide-react';
import type React from 'react';
import {Link, NavLink, Outlet, useNavigate} from 'react-router-dom';
import {Button} from '../ui/Button';
import {useCart} from '../../features/cart/CartContext';
import {paths} from '../../app/paths';

interface AppShellProps {
  onOpenCart: () => void;
}

export function AppShell({onOpenCart}: AppShellProps) {
  const {itemCount, subtotal} = useCart();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50 text-gray-950">
      <header className="sticky top-0 z-40 border-b border-gray-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
          <Link to={paths.store} className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-700 text-accent-400">
              <Store size={22} />
            </div>
            <div>
              <p className="text-base font-black leading-tight text-primary-900">ShreeJi Store</p>
              <p className="text-[10px] font-bold uppercase tracking-widest text-accent-700">Local FMCG Delivery</p>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            <NavItem to={paths.store}>Store</NavItem>
            <NavItem to={paths.admin}>Admin</NavItem>
            <NavItem to={paths.delivery}>Delivery</NavItem>
          </nav>

          <Button className="gap-2" onClick={onOpenCart}>
            <ShoppingBag size={18} />
            <span className="hidden sm:inline">₹{subtotal}</span>
            {itemCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-accent-500 px-1 text-[10px] font-black">
                {itemCount}
              </span>
            )}
          </Button>
        </div>
      </header>

      <main className="mx-auto min-h-[calc(100vh-4rem)] max-w-7xl px-4 py-6">
        <Outlet />
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 border-t border-gray-100 bg-white md:hidden">
        <MobileNavButton label="Store" onClick={() => navigate(paths.store)} />
        <MobileNavButton label="Admin" onClick={() => navigate(paths.admin)} />
        <MobileNavButton label="Delivery" onClick={() => navigate(paths.delivery)} />
      </nav>
    </div>
  );
}

function NavItem({to, children}: {to: string; children: React.ReactNode}) {
  return (
    <NavLink
      to={to}
      className={({isActive}) =>
        `rounded-lg px-3 py-2 text-sm font-bold ${isActive ? 'bg-primary-50 text-primary-800' : 'text-gray-500 hover:text-gray-900'}`
      }
    >
      {children}
    </NavLink>
  );
}

function MobileNavButton({label, onClick}: {label: string; onClick: () => void}) {
  return (
    <button className="py-3 text-xs font-black uppercase tracking-wider text-gray-600" onClick={onClick}>
      {label}
    </button>
  );
}
