import { MapPinIcon } from 'lucide-react';
import type { Product } from '../types';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <div data-cmp="ProductCard" className="bg-card rounded-xl overflow-hidden shadow-custom border border-border hover:shadow-lg transition-shadow">
      <div className="relative h-48 overflow-hidden">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover"
        />
      </div>
      <div className="p-6">
        <h3 className="font-display text-xl font-semibold text-foreground mb-2">
          {product.name}
        </h3>
        <div className="flex items-center justify-between mb-3">
          <span className="text-2xl font-bold text-primary">
            ₹{product.price}
          </span>
          <span className="text-muted-foreground text-sm">
            per {product.unit}
          </span>
        </div>
        <div className="flex items-center gap-2 text-muted-foreground text-sm mb-3">
          <MapPinIcon size={16} />
          <span>{product.location}</span>
        </div>
        <div className="pt-3 border-t border-border">
          <p className="text-sm text-muted-foreground">
            Sold by <span className="font-semibold text-foreground">{product.farmerName}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
