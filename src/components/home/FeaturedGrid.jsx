import { Link } from 'react-router-dom';
import ProductCard from '@/components/ProductCard';

export default function FeaturedGrid({ products = [] }) {
  if (!products.length) return null;

  return (
    <section className="border-y border-border bg-secondary/30">
      <div className="container-page py-16 md:py-24">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
          <div>
            <p className="label-mono">Curated for you</p>
            <h2 className="mt-3 font-heading text-4xl font-light tracking-[-0.01em] md:text-5xl">
              Featured pieces
            </h2>
          </div>
          <Link to="/shop" className="btn-quiet">Shop the archive →</Link>
        </div>

        <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id || product.slug} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}