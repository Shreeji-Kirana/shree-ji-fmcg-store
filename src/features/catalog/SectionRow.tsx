import {ArrowRight} from 'lucide-react';
import type React from 'react';
import {Link} from 'react-router-dom';
import type {CatalogProduct} from '../../types';
import {ProductCard} from './ProductGrid';

interface SectionRowProps {
  title: string;
  products: CatalogProduct[];
  viewAllHref?: string;
}

export const SectionRow: React.FC<SectionRowProps> = ({title, products, viewAllHref}) => {
  if (products.length === 0) {
    return null;
  }

  return (
    <section className="space-y-3 sm:space-y-4">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-lg font-semibold leading-tight text-accent-900 sm:text-xl lg:text-[22px]">{title}</h2>
        {viewAllHref && (
          <Link
            to={viewAllHref}
            className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-primary-800 hover:text-primary-900"
          >
            View all
            <ArrowRight size={16} />
          </Link>
        )}
      </div>

      <div className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:gap-4 sm:px-0">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            className="w-[44vw] min-w-[150px] max-w-[184px] snap-start sm:w-[176px] lg:w-[184px]"
          />
        ))}
      </div>
    </section>
  );
};
