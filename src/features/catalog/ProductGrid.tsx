import {ChevronDown, Plus} from 'lucide-react';
import type React from 'react';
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
  if (products.length === 0) {
    return <EmptyProducts />;
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-[repeat(auto-fit,minmax(160px,1fr))] xl:gap-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

export const ProductCard: React.FC<{product: CatalogProduct; className?: string}> = ({product, className = ''}) => {
  const {addVariant, getVariantQuantity, updateQuantity} = useCart();
  const defaultVariant = product.variants[0];
  const otherVariants = product.variants.slice(1, 3);

  return (
    <Card
      className={`group flex h-full min-w-0 flex-col rounded-card border-line bg-surface shadow-card hover:border-primary-300 hover:shadow-card-hover lg:hover:-translate-y-0.5 ${className}`}
    >
      <div className="aspect-square overflow-hidden bg-accent-100 p-2.5 sm:p-3">
        <ProductImage
          src={product.imageUrl}
          alt={product.name}
          label={product.name}
          className="h-full w-full rounded-lg object-contain transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </div>

      <div className="flex flex-1 flex-col gap-2.5 p-2.5 sm:p-3">
        <div className="min-h-[3.65rem]">
          {product.brand && <p className="truncate text-[11px] font-semibold uppercase text-accent-500">{product.brand}</p>}
          <h3 className="line-clamp-2 break-words text-sm font-semibold leading-5 text-accent-900 sm:text-[15px]">
            {product.name}
          </h3>
          <p className="mt-0.5 truncate text-xs font-medium text-accent-500">
            {product.variants.length > 1 ? `${product.variants.length} variants` : defaultVariant?.variantName}
          </p>
        </div>

        {defaultVariant && (
          <div className="mt-auto space-y-2">
            <div className="flex items-end justify-between gap-2">
              <div className="min-w-0">
                <p className="text-base font-bold leading-none text-accent-900">₹{defaultVariant.price}</p>
                {defaultVariant.mrp && defaultVariant.mrp > defaultVariant.price && (
                  <p className="mt-1 text-[11px] font-semibold text-accent-500 line-through">₹{defaultVariant.mrp}</p>
                )}
              </div>
              <p className="shrink-0 rounded-full bg-accent-100 px-2 py-1 text-[10px] font-bold text-accent-500">
                {defaultVariant.stockQty > 0 ? 'In stock' : 'Sold out'}
              </p>
            </div>
            <VariantCartControl product={product} variant={defaultVariant} compact={false} />
          </div>
        )}

        {otherVariants.length > 0 && (
          <details className="group/options border-t border-line pt-2">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-xs font-semibold text-accent-600">
              <span>More options</span>
              <ChevronDown size={14} className="transition-transform group-open/options:rotate-180" />
            </summary>
            <div className="mt-2 grid gap-1.5">
              {otherVariants.map((variant) => (
                <div
                  key={variant.id}
                  className="flex min-w-0 items-center justify-between gap-2 rounded-button bg-accent-100 px-2 py-1.5 text-left text-[11px] font-semibold"
                >
                  <div className="min-w-0">
                    <p className="truncate text-accent-800">{variant.variantName}</p>
                    <p className="font-bold text-primary-800">₹{variant.price}</p>
                  </div>
                  <VariantCartControl product={product} variant={variant} compact />
                </div>
              ))}
            </div>
          </details>
        )}
      </div>
    </Card>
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
    const outOfStock = variant.stockQty === 0;

    if (quantity > 0) {
      return (
        <QuantityStepper
          size={compact ? 'sm' : 'md'}
          quantity={quantity}
          label={`Quantity for ${product.name} ${variant.variantName}`}
          maxQuantity={variant.stockQty}
          onDecrement={() => updateQuantity(variant.id, -1)}
          onIncrement={() => addVariant(product, variant)}
        />
      );
    }

    return (
      <Button
        size={compact ? 'icon' : 'md'}
        fullWidth={!compact}
        className={compact ? 'h-7 w-7 rounded-button' : 'h-9 rounded-button px-3 text-sm font-semibold'}
        onClick={() => addVariant(product, variant)}
        disabled={outOfStock}
        aria-label={outOfStock ? `${product.name} ${variant.variantName} is out of stock` : `Add ${product.name} ${variant.variantName}`}
      >
        {compact ? <Plus size={14} /> : outOfStock ? 'Sold out' : '+ ADD'}
      </Button>
    );
  }
};

function EmptyProducts() {
  return (
    <div className="rounded-card border border-dashed border-line bg-surface p-6 text-center sm:p-10">
      <p className="font-bold text-accent-800">No products found</p>
      <p className="mt-1 text-sm text-accent-500">Try another search or category.</p>
    </div>
  );
}
