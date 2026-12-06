import { Link } from 'react-router-dom';
import { Image } from '@/components/ui/image';

export default function Hero({ image, artisanImage }) {
  return (
    <section className="border-b border-border">
      <div className="container-page grid lg:grid-cols-12">
        <div className="flex flex-col justify-center py-14 lg:col-span-6 lg:py-24 lg:pr-16">
          <p className="label-mono">Handmade in Sri Lanka</p>
          <h1 className="mt-6 font-heading text-[3.1rem] font-light leading-[0.95] tracking-[-0.02em] sm:text-6xl lg:text-[4.6rem]">
            Discover the hands behind Sri Lanka&rsquo;s finest{' '}
            <em className="text-primary">crafts.</em>
          </h1>
          <p className="mt-8 max-w-md text-[17px] leading-relaxed text-muted-foreground">
            Explore authentic handmade pieces created by artisans across the island — each
            carrying a story, a tradition, and a piece of Sri Lanka.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link to="/shop" className="btn-primary">Explore crafts</Link>
            <Link to="/artisans" className="btn-outline">Meet the artisans</Link>
          </div>

          <dl className="mt-14 grid grid-cols-3 gap-6 border-t border-border pt-7">
            <div>
              <dt className="field-label">Direct</dt>
              <dd className="mt-1.5 text-sm">From the maker</dd>
            </div>
            <div>
              <dt className="field-label">Delivery</dt>
              <dd className="mt-1.5 text-sm">Island-wide</dd>
            </div>
            <div>
              <dt className="field-label">Payment</dt>
              <dd className="mt-1.5 text-sm">Bank transfer</dd>
            </div>
          </dl>
        </div>

        <div className="relative lg:col-span-6 lg:border-l lg:border-border">
          <div className="relative h-[380px] overflow-hidden sm:h-[480px] lg:h-full lg:min-h-[660px]">
            <Image src={image} alt="Hand-carved wood in an artisan workshop" className="h-full w-full" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/5 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-white/70">In the workshop</p>
                <p className="mt-2 font-heading text-2xl text-white">Ambalangoda, Southern Province</p>
              </div>
              <Image
                src={artisanImage}
                alt="Artisan at work"
                className="hidden h-16 w-16 border border-white/30 sm:block"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}