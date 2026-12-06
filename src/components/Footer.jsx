import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="container-page grid gap-12 py-16 md:grid-cols-12 md:py-20">
        <div className="md:col-span-5">
          <p className="font-heading text-3xl font-semibold tracking-tight">
            HELA<span className="text-primary">.</span>
          </p>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
            Crafted by Sri Lanka. Delivered to you. A curated marketplace for handmade
            pieces, bought directly from the people who make them.
          </p>
          <p className="mt-8 font-mono text-[10px] uppercase tracking-[0.24em] text-muted-foreground">
            Island-wide delivery · Pay by bank transfer
          </p>
        </div>

        <div className="md:col-span-3">
          <h4 className="field-label">Marketplace</h4>
          <ul className="mt-5 space-y-3 text-sm">
            <li><Link to="/shop" className="link-underline">Shop all</Link></li>
            <li><Link to="/shop" className="link-underline">Categories</Link></li>
            <li><Link to="/artisans" className="link-underline">Artisans</Link></li>
            <li><Link to="/track-order" className="link-underline">Track your order</Link></li>
          </ul>
        </div>

        <div className="md:col-span-2">
          <h4 className="field-label">Discover</h4>
          <ul className="mt-5 space-y-3 text-sm">
            <li><Link to="/story" className="link-underline">Our story</Link></li>
            <li><Link to="/story" className="link-underline">How it works</Link></li>
            <li><Link to="/contact" className="link-underline">Become an artisan</Link></li>
          </ul>
        </div>

        <div className="md:col-span-2">
          <h4 className="field-label">Support</h4>
          <ul className="mt-5 space-y-3 text-sm">
            <li><Link to="/contact" className="link-underline">Contact</Link></li>
            <li><Link to="/story" className="link-underline">Shipping</Link></li>
            <li><Link to="/login" className="link-underline">Admin login</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="container-page flex flex-col gap-2 py-6 text-[11px] uppercase tracking-[0.16em] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} HELA Marketplace · Sri Lanka</span>
          <span>Handmade, not mass produced</span>
        </div>
      </div>
    </footer>
  );
}