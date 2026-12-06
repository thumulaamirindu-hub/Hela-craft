import { Link } from 'react-router-dom';
import { Image } from '@/components/ui/image';

export default function CategoryStrip({ categories = [] }) {
  if (!categories.length) return null;

  return (
    <section className="container-page py-16 md:py-24">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div>
          <p className="label-mono">Explore</p>
          <h2 className="mt-3 font-heading text-4xl font-light tracking-[-0.01em] md:text-5xl">
            Crafts of Sri Lanka
          </h2>
        </div>
        <Link to="/shop" className="btn-quiet">View all pieces →</Link>
      </div>

      <div className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category, index) => (
          <Link
            key={category.id || category.slug}
            to={`/shop?category=${encodeURIComponent(category.name)}`}
            className={`group block ${index === 0 ? 'lg:col-span-2' : ''}`}
          >
            <div className="overflow-hidden bg-secondary">
              <Image
                src={category.image}
                alt={category.name}
                className={`w-full transition-transform duration-700 group-hover:scale-[1.03] ${
                  index === 0 ? 'aspect-[16/10]' : 'aspect-[4/3]'
                }`}
              />
            </div>
            <div className="mt-4 flex items-start justify-between gap-4">
              <div>
                <h3 className="font-heading text-2xl leading-tight transition-colors group-hover:text-primary">
                  {category.name}
                </h3>
                <p className="mt-1 max-w-sm text-sm text-muted-foreground">{category.description}</p>
              </div>
              <span className="pt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                Explore →
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}