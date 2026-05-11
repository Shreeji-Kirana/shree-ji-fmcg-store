import {Plus} from 'lucide-react';
import {ProductImage} from '../../components/catalog/ProductImage';
import {Button} from '../../components/ui/Button';
import {Card} from '../../components/ui/Card';
import type {CatalogProduct, ProductVariant} from '../../types';
import {useCart} from '../cart/CartContext';
import {QuantityStepper} from '../cart/QuantityStepper';

interface ProductGridProps {
  products: CatalogProduct[];
}

export function ProductGrid({products}: ProductGridProps) {
  const {addVariant, getVariantQuantity, updateQuantity} = useCart();

  if (products.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-gray-200 bg-white p-6 text-center sm:p-10">
        <p className="font-bold text-gray-800">No products found</p>
        <p className="mt-1 text-sm text-gray-500">Try another search or category.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
      {products.map((product) => {
        const defaultVariant = product.variants[0];

        return (
          <Card key={product.id} className="group min-w-0 rounded-xl border-[#eceee5] shadow-[0_2px_10px_rgba(31,41,55,0.04)]">
            <div className="aspect-square overflow-hidden bg-[#f2f4ef]">
              <ProductImage
                src={product.imageUrl}
                alt={product.name}
                label={product.name}
                className="h-full w-full object-contain p-2.5 transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div className="space-y-2.5 p-2.5">
              <div>
                <p className="line-clamp-2 min-h-9 break-words text-sm font-semibold leading-4.5 text-gray-900">{product.name}</p>
                <p className="text-[11px] font-semibold text-gray-500">
                  {product.variants.length > 1 ? `${product.variants.length} variants` : defaultVariant?.variantName}
                </p>
              </div>
              {defaultVariant && (
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-base font-bold text-gray-900">₹{defaultVariant.price}</p>
                    <p className="text-[10px] font-bold uppercase tracking-wide text-gray-400">
                      Stock {defaultVariant.stockQty}
                    </p>
                  </div>
                  <VariantCartControl product={product} variant={defaultVariant} compact={false} />
                </div>
              )}
              {product.variants.length > 1 && (
                <div className="grid gap-1.5 border-t border-gray-100 pt-2.5">
                  {product.variants.slice(1).map((variant) => (
                    <div
                      key={variant.id}
                      className="flex min-w-0 items-center justify-between gap-2 rounded-lg bg-[#f6f7f3] px-2 py-1.5 text-left text-[11px] font-bold"
                    >
                      <div className="min-w-0">
                        <p className="truncate">{variant.variantName}</p>
                        <p className="text-primary-700">₹{variant.price}</p>
                      </div>
                      <VariantCartControl product={product} variant={variant} compact />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
        );
      })}
    </div>
  );

  function VariantCartControl({
    product,
    variant,
    compact,
  }: {
    product: CatalogProduct;
    variant: ProductVariant;
    compact: boolean;
  }) {
    const quantity = getVariantQuantity(variant.id);

    if (quantity > 0) {
      return (
        <QuantityStepper
          size={compact ? 'sm' : 'md'}
          quantity={quantity}
          label={`Quantity for ${product.name} ${variant.variantName}`}
          onDecrement={() => updateQuantity(variant.id, -1)}
          onIncrement={() => addVariant(product, variant)}
        />
      );
    }

    return (
      <Button
        size="icon"
        className={compact ? 'h-7 w-7 rounded-lg' : 'h-9 w-9 rounded-lg'}
        onClick={() => addVariant(product, variant)}
        aria-label={`Add ${product.name} ${variant.variantName}`}
      >
        <Plus size={compact ? 14 : 18} />
      </Button>
    );
  }
}
