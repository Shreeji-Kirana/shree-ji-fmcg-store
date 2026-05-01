import {Plus} from 'lucide-react';
import {Button} from '../../components/ui/Button';
import {Card} from '../../components/ui/Card';
import type {CatalogProduct} from '../../types';
import {useCart} from '../cart/CartContext';

interface ProductGridProps {
  products: CatalogProduct[];
}

export function ProductGrid({products}: ProductGridProps) {
  const {addVariant} = useCart();

  if (products.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-gray-200 bg-white p-10 text-center">
        <p className="font-bold text-gray-800">No products found</p>
        <p className="mt-1 text-sm text-gray-500">Try another search or category.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {products.map((product) => {
        const defaultVariant = product.variants[0];

        return (
          <Card key={product.id} className="group">
            <div className="aspect-square overflow-hidden bg-gray-50">
              <img
                src={product.imageUrl}
                alt={product.name}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="space-y-3 p-3">
              <div>
                <p className="truncate text-sm font-black text-gray-950">{product.name}</p>
                <p className="text-xs font-semibold text-gray-500">
                  {product.variants.length > 1 ? `${product.variants.length} variants` : defaultVariant?.variantName}
                </p>
              </div>
              {defaultVariant && (
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-lg font-black text-primary-700">₹{defaultVariant.price}</p>
                    <p className="text-[10px] font-bold uppercase tracking-wide text-gray-400">
                      Stock {defaultVariant.stockQty}
                    </p>
                  </div>
                  <Button
                    size="icon"
                    className="h-9 w-9 rounded-lg"
                    onClick={() => addVariant(product, defaultVariant)}
                    aria-label={`Add ${product.name}`}
                  >
                    <Plus size={18} />
                  </Button>
                </div>
              )}
              {product.variants.length > 1 && (
                <div className="grid gap-2 border-t border-gray-100 pt-3">
                  {product.variants.slice(1).map((variant) => (
                    <button
                      key={variant.id}
                      className="flex items-center justify-between rounded-lg bg-gray-50 px-2 py-1.5 text-left text-xs font-bold hover:bg-primary-50"
                      onClick={() => addVariant(product, variant)}
                    >
                      <span className="truncate">{variant.variantName}</span>
                      <span className="text-primary-700">₹{variant.price}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </Card>
        );
      })}
    </div>
  );
}
