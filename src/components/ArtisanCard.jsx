import { Link } from 'react-router-dom';
import { Image } from '@/components/ui/image';

export default function ArtisanCard({ artisan }) {
  return (
    <Link to={`/artisans/${artisan.slug}`} className="group block">
      <div className="overflow-hidden bg-secondary">
        <Image
          src={artisan.photo}
          alt={artisan.name}
          className="aspect-[5/6] w-full transition-transform duration-700 group-hover:scale-[1.03]"
        />
      </div>
      <div className="mt-4 border-t border-border pt-3">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-heading text-2xl leading-tight transition-colors group-hover:text-primary">
            {artisan.name}
          </h3>
          {artisan.years_experience ? (
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              {artisan.years_experience} yrs
            </span>
          ) : null}
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          {artisan.craft} · {artisan.region}
        </p>
      </div>
    </Link>
  );
}