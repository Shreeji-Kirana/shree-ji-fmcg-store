import {ArrowRight, Clock, MapPin, Phone} from 'lucide-react';
import {Link} from 'react-router-dom';
import {paths} from '../../app/paths';
import shreejiLogo from '../../assets/images/shreejilogo.png';

interface FooterProps {
  storeName?: string;
  whatsappNumber?: string;
}

export function Footer({storeName = 'ShreeJi Store', whatsappNumber}: FooterProps) {
  const waNumber = whatsappNumber?.replace(/\D/g, '') ?? '';
  const waHref = waNumber
    ? `https://wa.me/${waNumber}?text=Hi%20${encodeURIComponent(storeName)}%2C%20I%20need%20help%20with%20my%20order.`
    : undefined;

  return (
    <footer className="border-t border-brand-700/60 bg-brand-900 text-white">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">

          {/* Brand column */}
          <div>
            <div className="mb-4 flex items-center gap-3">
              <img src={shreejiLogo} alt="ShreeJi Store" className="h-12 w-12 rounded-full object-cover ring-2 ring-primary-500/40" />
              <div className="min-w-0">
                <p className="truncate text-base font-black text-white">{storeName}</p>
                <p className="truncate text-[11px] font-semibold uppercase tracking-wide text-primary-400">
                  FMCG · किराना एवं जनरल स्टोर
                </p>
              </div>
            </div>
            <p className="text-sm font-medium italic text-white/60">
              "Vishwas, Gunvatta aur Sahi Daam"
            </p>
            <ul className="mt-4 space-y-2.5 text-sm font-medium text-white/70">
              <li className="flex items-start gap-2">
                <MapPin size={14} className="mt-0.5 shrink-0 text-primary-400" />
                <span>बसेर कॉलोनी, मंदसौर (म.प्र.) 458001</span>
              </li>
              <li className="flex items-center gap-2">
                <Clock size={14} className="shrink-0 text-primary-400" />
                <span>Mon–Sat 8 am–8 pm · Sun 9 am–6 pm</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone size={14} className="shrink-0 text-primary-400" />
                <a href="tel:7999016669" className="transition-colors hover:text-white">
                  7999016669
                </a>
              </li>
              {waHref && (
                <li>
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-button bg-[#25D366] px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-[#1ebe5d]"
                  >
                    <WhatsAppIcon size={13} />
                    Chat on WhatsApp
                  </a>
                </li>
              )}
            </ul>
          </div>

          {/* Quick links */}
          <div>
            <p className="mb-3 text-sm font-bold text-white">Quick Links</p>
            <ul className="space-y-2">
              {[
                {label: 'Home', to: paths.store},
                {label: 'All Categories', to: `${paths.store}#all-categories`},
                {label: 'Cart', to: paths.cart},
                {label: 'Checkout', to: paths.checkout},
              ].map(({label, to}) => (
                <li key={label}>
                  <Link
                    to={to}
                    className="flex items-center gap-1.5 text-sm font-medium text-white/60 transition-colors hover:text-primary-400"
                  >
                    <ArrowRight size={12} />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Delivery & Payment */}
          <div>
            <p className="mb-3 text-sm font-bold text-white">Delivery & Payment</p>
            <ul className="space-y-2 text-sm font-medium text-white/60">
              <li>Same-day delivery within serviceable pincodes</li>
              <li>Cash on Delivery (COD) available</li>
              <li>UPI payments via Razorpay — instant & secure</li>
              <li>HOCCO Ice Cream available in-store</li>
              <li>Delivery fee and minimum order varies by area</li>
            </ul>
          </div>

          {/* Policies */}
          <div>
            <p className="mb-3 text-sm font-bold text-white">Policies</p>
            <ul className="space-y-2 text-sm font-medium text-white/60">
              <li>Returns accepted within 24 hours of delivery for damaged items.</li>
              <li>Perishables are non-returnable once delivered.</li>
              <li>For order issues, contact us on WhatsApp.</li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-brand-700/50 pt-6 text-center text-xs font-medium text-white/30">
          © {new Date().getFullYear()} {storeName}. All rights reserved. · Mandsaur, Madhya Pradesh
        </div>
      </div>
    </footer>
  );
}

function WhatsAppIcon({size = 20}: {size?: number}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}
