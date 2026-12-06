import { Link } from 'react-router-dom';
import { Image } from '@/components/ui/image';
import { formatLKR } from '@/lib/format';

export default function ProductCard({ product, className = '' }) {
  const soldOut = Number(product.stock ?? 0) <= 0;
  const image = product.images?.[0];

  return (
    <Link to={`/product/${product.slug}`} className={`group block ${className}`}>
      <div className="relative overflow-hidden bg-secondary">
        <Image
          src={image}
          alt={product.name}
          className="aspect-[4/5] w-full transition-transform duration-700 group-hover:scale-[1.03]"
        />
        {soldOut && (
          <span className="absolute left-3 top-3 bg-background px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em]">
            Sold out
          </span>
        )}
        <span className="absolute bottom-3 left-3 bg-background/90 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] opacity-0 transition-opacity group-hover:opacity-100">
          View piece
        </span>
      </div>

      <div className="mt-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            {product.region}
          </p>
          <h3 className="mt-1.5 font-heading text-xl leading-tight transition-colors group-hover:text-primary">
            {product.name}
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">by {product.artisan_name}</p>
        </div>
        <p className="whitespace-nowrap pt-1 font-mono text-xs">{formatLKR(product.price)}</p>
      </div>
    </Link>
  );
}