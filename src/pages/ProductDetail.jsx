import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, Minus, Plus, Truck } from 'lucide-react';
import { db as base44 } from '@/api/localClient';
import { Image } from '@/components/ui/image';
import ProductCard from '@/components/ProductCard';
import { useCart } from '@/context/CartContext';
import { formatLKR } from '@/lib/format';
import { unwrap } from '@/lib/data';

export default function ProductDetail() {
  const { slug } = useParams();
  const { addItem } = useCart();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setQuantity(1);
    base44.entities.Product
      .filter({ slug, status: 'active' })
      .then((result) => {
        if (!active) return;
        const found = unwrap(result)[0] || null;
        setProduct(found);
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    if (!product?.category) return;
    base44.entities.Product
      .filter({ category: product.category, status: 'active' }, { limit: 8 })
      .then((result) =>
        setRelated(unwrap(result).filter((item) => item.id !== product.id).slice(0, 4))
      );
  }, [product]);

  if (loading) {
    return <div className="container-page py-28 text-center text-sm text-muted-foreground">Loading piece…</div>;
  }

  if (!product) {
    return (
      <div className="container-page py-28 text-center">
        <h1 className="font-heading text-4xl">Piece not found</h1>
        <p className="mt-3 text-sm text-muted-foreground">This piece may have been sold or removed.</p>
        <Link to="/shop" className="btn-primary mt-8">Back to the shop</Link>
      </div>
    );
  }

  const soldOut = Number(product.stock ?? 0) <= 0;
  const images = product.images?.length ? product.images : [''];

  const handleAdd = () => {
    addItem(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 2200);
  };

  return (
    <>
      <div className="container-page pt-6">
        <nav className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          <Link to="/" className="hover:text-primary">Home</Link>
          <span>/</span>
          <Link to="/shop" className="hover:text-primary">Shop</Link>
          <span>/</span>
          <Link to={`/shop?category=${encodeURIComponent(product.category || '')}`} className="hover:text-primary">
            {product.category}
          </Link>
        </nav>
      </div>

      <section className="container-page grid gap-10 py-8 md:grid-cols-2 md:gap-16 md:py-14">
        <div className="space-y-3">
          <div className="bg-secondary">
            <Image src={images[0]} alt={product.name} className="aspect-[4/5] w-full" />
          </div>
          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {images.slice(1, 5).map((image, index) => (
                <Image key={index} src={image} alt={`${product.name} view ${index + 2}`} className="aspect-square w-full" />
              ))}
            </div>
          )}
        </div>

        <div className="md:pt-4">
          <p className="label-mono">{product.region}</p>
          <h1 className="mt-4 font-heading text-4xl font-light leading-[1.03] tracking-[-0.01em] md:text-5xl">
            {product.name}
          </h1>

          <div className="mt-5 flex items-center gap-3">
            <p className="font-mono text-base">{formatLKR(product.price)}</p>
            <span className="text-muted-foreground/40">|</span>
            <Link to={`/artisans/${product.artisan_slug}`} className="text-sm text-primary link-underline">
              by {product.artisan_name}
            </Link>
          </div>

          <p className="mt-6 text-[17px] leading-relaxed text-muted-foreground">{product.description}</p>

          <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-border py-6">
            <div>
              <dt className="field-label">Materials</dt>
              <dd className="mt-1.5 text-sm">{product.materials || 'Natural, locally sourced'}</dd>
            </div>
            <div>
              <dt className="field-label">Size</dt>
              <dd className="mt-1.5 text-sm">{product.dimensions || '—'}</dd>
            </div>
            <div>
              <dt className="field-label">Made in</dt>
              <dd className="mt-1.5 text-sm">{product.region}</dd>
            </div>
            <div>
              <dt className="field-label">Availability</dt>
              <dd className="mt-1.5 text-sm">
                {soldOut ? 'Sold out' : `${product.stock} in stock`}
              </dd>
            </div>
          </dl>

          <div className="mt-8">
            {soldOut ? (
              <div className="border border-border px-6 py-5 text-sm text-muted-foreground">
                This piece has found a home. Message us and we can ask the artisan for a similar one.
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-stretch gap-3">
                  <div className="flex items-center border border-border">
                    <button
                      onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                      className="px-4 py-4 text-muted-foreground hover:text-foreground"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-10 text-center font-mono text-sm">{quantity}</span>
                    <button
                      onClick={() => setQuantity((value) => Math.min(product.stock, value + 1))}
                      className="px-4 py-4 text-muted-foreground hover:text-foreground"
                      aria-label="Increase quantity"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <button onClick={handleAdd} className="btn-primary flex-1">
                    {added ? (
                      <>
                        <Check className="h-4 w-4" /> Added to cart
                      </>
                    ) : (
                      'Add to cart'
                    )}
                  </button>
                </div>
                <Link to="/cart" className="mt-3 block text-center font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground hover:text-primary">
                  View cart →
                </Link>
              </>
            )}
          </div>

          <div className="mt-8 flex items-start gap-3 bg-secondary/60 p-4 text-sm text-muted-foreground">
            <Truck className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.5} />
            <p>
              Island-wide delivery. Pay by bank transfer after checkout — we confirm your payment
              and dispatch within 2 working days.
            </p>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="border-t border-border">
          <div className="container-page py-14 md:py-20">
            <p className="label-mono">More in {product.category}</p>
            <div className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}