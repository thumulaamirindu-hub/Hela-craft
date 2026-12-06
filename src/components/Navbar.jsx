import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X, ShoppingBag } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { cn } from '@/lib/utils';

const links = [
  { to: '/shop', label: 'Shop' },
  { to: '/artisans', label: 'Artisans' },
  { to: '/story', label: 'Our Story' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const { cartCount } = useCart();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
      <div className="container-page flex h-[72px] items-center justify-between gap-6 md:h-[88px]">
        <Link to="/" className="font-heading text-3xl font-semibold tracking-tight md:text-[34px]">
          HELA<span className="text-primary">.</span>
        </Link>

        <nav className="hidden items-center gap-9 md:flex">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                cn(
                  'text-[13px] tracking-wide transition-colors hover:text-primary',
                  isActive ? 'text-primary' : 'text-foreground'
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-4 md:gap-6">
          <Link to="/track-order" className="hidden text-[11px] uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:text-primary sm:block">
            Track order
          </Link>
          <Link to="/cart" className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em]">
            <ShoppingBag className="h-4 w-4" strokeWidth={1.5} />
            <span className="hidden sm:inline">Cart</span>
            <span className="font-mono">({cartCount})</span>
          </Link>
          <button
            className="md:hidden"
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            {open ? <X className="h-5 w-5" strokeWidth={1.5} /> : <Menu className="h-5 w-5" strokeWidth={1.5} />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-border bg-background md:hidden">
          <div className="container-page flex flex-col py-2">
            {links.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setOpen(false)}
                className="border-b border-border/60 py-4 text-sm uppercase tracking-[0.16em]"
              >
                {link.label}
              </Link>
            ))}
            <Link to="/track-order" onClick={() => setOpen(false)} className="py-4 text-sm uppercase tracking-[0.16em]">
              Track order
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}