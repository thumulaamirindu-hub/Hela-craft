import { Link } from 'react-router-dom';

export default function ArtisanCta() {
  return (
    <section className="bg-accent text-accent-foreground">
      <div className="container-page grid gap-8 py-16 md:grid-cols-12 md:items-center md:py-20">
        <div className="md:col-span-7">
          <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-accent-foreground/70">
            Are you an artisan?
          </p>
          <h2 className="mt-4 font-heading text-4xl font-light leading-[1.03] md:text-5xl">
            Your craft deserves to be seen.
          </h2>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-accent-foreground/80">
            Bring your handmade work to customers across Sri Lanka. We photograph, list and
            deliver — you keep making.
          </p>
        </div>
        <div className="md:col-span-5 md:justify-self-end">
          <Link
            to="/contact?topic=artisan"
            className="inline-flex items-center gap-2 bg-background px-7 py-4 text-[11px] font-medium uppercase tracking-[0.18em] text-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            Apply to join HELA →
          </Link>
        </div>
      </div>
    </section>
  );
}