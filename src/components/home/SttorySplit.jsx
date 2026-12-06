import { Link } from 'react-router-dom';
import { Image } from '@/components/ui/image';

export default function StorySplit({ image, featuredArtisan }) {
  return (
    <section className="container-page grid gap-10 py-16 md:grid-cols-2 md:items-center md:gap-16 md:py-24">
      <div className="relative">
        <Image src={image} alt="Artisan hands at work" className="aspect-[5/6] w-full" />
        <div className="absolute -bottom-6 -right-6 hidden border border-border bg-background p-6 md:block">
          <p className="font-heading text-4xl font-light">92<span className="text-primary">%</span></p>
          <p className="mt-2 max-w-[130px] font-mono text-[10px] uppercase leading-relaxed tracking-[0.18em] text-muted-foreground">
            of every sale goes to the maker
          </p>
        </div>
      </div>

      <div className="md:pl-4">
        <p className="label-mono">The people behind the craft</p>
        <h2 className="mt-5 font-heading text-4xl font-light leading-[1.02] tracking-[-0.01em] md:text-6xl">
          Every piece has a <em className="text-primary">story.</em>
        </h2>
        <p className="mt-6 max-w-md text-[17px] leading-relaxed text-muted-foreground">
          Behind every handmade piece is a person, a place, and generations of knowledge.
          We work with carvers, weavers, potters and founders across the island — and we
          name each of them on the piece they made.
        </p>

        {featuredArtisan && (
          <div className="mt-8 border-l border-primary pl-5">
            <p className="font-heading text-xl">{featuredArtisan.name}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {featuredArtisan.craft} · {featuredArtisan.region}
            </p>
          </div>
        )}

        <Link to="/artisans" className="btn-primary mt-9">Meet the makers</Link>
      </div>
    </section>
  );
}