import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { db as base44 } from '@/api/localClient';
import { Image } from '@/components/ui/image';
import ProductCard from '@/components/ProductCard';
import { unwrap } from '@/lib/data';

export default function ArtisanProfile() {
  const { slug } = useParams();
  const [artisan, setArtisan] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    base44.entities.Artisan
      .filter({ slug })
      .then((result) => {
        if (active) setArtisan(unwrap(result)[0] || null);
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    if (!artisan?.name) return;
    base44.entities.Product
      .filter({ artisan_name: artisan.name, status: 'active' }, { limit: 24 })
      .then((result) => setProducts(unwrap(result)));
  }, [artisan]);

  if (loading) {
    return <div className="container-page py-28 text-center text-sm text-muted-foreground">Loading artisan…</div>;
  }

  if (!artisan) {
    return (
      <div className="container-page py-28 text-center">
        <h1 className="font-heading text-4xl">Artisan not found</h1>
        <Link to="/artisans" className="btn-primary mt-8">All artisans</Link>
      </div>
    );
  }

  return (
    <>
      <section className="border-b border-border">
        <div className="container-page grid gap-10 py-10 md:grid-cols-12 md:gap-16 md:py-16">
          <div className="md:col-span-5">
            <Image src={artisan.photo} alt={artisan.name} className="aspect-[5/6] w-full" />
          </div>
          <div className="flex flex-col justify-center md:col-span-7">
            <p className="label-mono">{artisan.craft} · {artisan.region}</p>
            <h1 className="mt-4 font-heading text-4xl font-light leading-[1.02] tracking-[-0.01em] md:text-6xl">
              {artisan.name}
            </h1>
            {artisan.bio && (
              <p className="mt-5 max-w-lg text-[17px] leading-relaxed text-muted-foreground">{artisan.bio}</p>
            )}
            {artisan.story && (
              <p className="mt-6 max-w-xl border-l border-primary pl-5 text-sm leading-relaxed text-foreground/80">
                {artisan.story}
              </p>
            )}
            <div className="mt-8 flex flex-wrap gap-10 border-t border-border pt-6">
              <div>
                <p className="field-label">Working since</p>
                <p className="mt-1.5 font-heading text-2xl">
                  {artisan.years_experience ? `${artisan.years_experience} years` : '—'}
                </p>
              </div>
              <div>
                <p className="field-label">Based in</p>
                <p className="mt-1.5 font-heading text-2xl">{artisan.region}</p>
              </div>
              <div>
                <p className="field-label">Pieces on HELA</p>
                <p className="mt-1.5 font-heading text-2xl">{products.length}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-12 md:py-16">
        <p className="label-mono">Their work</p>
        <h2 className="mt-3 font-heading text-3xl font-light md:text-4xl">Pieces by {artisan.name}</h2>

        {products.length === 0 ? (
          <p className="mt-8 text-sm text-muted-foreground">
            No pieces listed right now. Get in touch and we can arrange a commission.
          </p>
        ) : (
          <div className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}