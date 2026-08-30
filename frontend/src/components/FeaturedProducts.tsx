import { SectionHeading } from './SectionHeading';
import { ProductCard } from './ProductCard';
import { featuredProducts } from '../data/mockData';
import type { Product } from '../types';

interface FeaturedProductsProps {
  products?: Product[];
}

export function FeaturedProducts({ products = featuredProducts }: FeaturedProductsProps) {
  return (
    <section data-cmp="FeaturedProducts" className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <SectionHeading
          title="Featured Produce"
          subtitle="Discover fresh, quality agricultural products directly from farmers across India"
        />
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
