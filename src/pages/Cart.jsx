import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, X } from 'lucide-react';
import { db as base44 } from '@/api/localClient';
import { Image } from '@/components/ui/image';
import PageHeader from '@/components/PageHeader';
import { useCart } from '@/context/CartContext';
import { formatLKR } from '@/lib/format';
import { unwrap } from '@/lib/data';

export default function Cart() {
  const { items, removeItem, updateQuantity, cartTotal, cartCount } = useCart();
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    base44.entities.StoreSetting.list().then((result) => setSettings(unwrap(result)[0] || null));
  }, []);

  const baseFee = Number(settings?.delivery_fee ?? 450);
  const freeOver = Number(settings?.free_delivery_over ?? 0);
  const deliveryFee = cartTotal > 0 && !(freeOver > 0 && cartTotal >= freeOver) ? baseFee : 0;
  const total = cartTotal + deliveryFee;

  return (
    <>
      <PageHeader
        eyebrow="Your cart"
        title={cartCount ? `${cartCount} ${cartCount === 1 ? 'piece' : 'pieces'} reserved` : 'Your cart is empty'}
      />

      <div className="container-page py-10 md:py-14">
        {items.length === 0 ? (
          <div className="border border-dashed border-border py-20 text-center">
            <p className="font-heading text-2xl">Nothing here yet</p>
            <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
              Handmade pieces tend to be kept in small numbers. Have a look at the archive.
            </p>
            <Link to="/shop" className="btn-primary mt-8">Browse the shop</Link>
          </div>
        ) : (
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <ul className="border-t border-border">
                {items.map((item) => (
                  <li key={item.product_id} className="flex gap-4 border-b border-border py-5 sm:gap-6">
                    <Link to={`/product/${item.slug}`} className="w-24 shrink-0 bg-secondary sm:w-32">
                      <Image src={item.image} alt={item.name} className="aspect-[4/5] w-full" />
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <Link to={`/product/${item.slug}`} className="font-heading text-xl leading-tight hover:text-primary">
                            {item.name}
                          </Link>
                          <p className="mt-1 text-xs text-muted-foreground">by {item.artisan_name}</p>
                        </div>
                        <button
                          onClick={() => removeItem(item.product_id)}
                          className="text-muted-foreground transition-colors hover:text-destructive"
                          aria-label={`Remove ${item.name}`}
                        >
                          <X className="h-4 w-4" strokeWidth={1.5} />
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center border border-border">
                          <button
                            onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                            className="px-3 py-2 text-muted-foreground hover:text-foreground disabled:opacity-40"
                            disabled={item.quantity <= 1}
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-8 text-center font-mono text-xs">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                            className="px-3 py-2 text-muted-foreground hover:text-foreground disabled:opacity-40"
                            disabled={item.quantity >= (item.stock || 99)}
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <p className="font-mono text-sm">{formatLKR(item.price * item.quantity)}</p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <Link to="/shop" className="mt-6 inline-block font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground hover:text-primary">
                ← Continue shopping
              </Link>
            </div>

            <aside className="lg:col-span-4">
              <div className="border border-border bg-card p-6">
                <h2 className="font-heading text-2xl">Order summary</h2>
                <dl className="mt-5 space-y-3 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Subtotal</dt>
                    <dd className="font-mono">{formatLKR(cartTotal)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Delivery</dt>
                    <dd className="font-mono">{deliveryFee === 0 ? 'Free' : formatLKR(deliveryFee)}</dd>
                  </div>
                  {freeOver > 0 && cartTotal < freeOver && (
                    <p className="text-xs text-muted-foreground">
                      Free delivery on orders over {formatLKR(freeOver)}.
                    </p>
                  )}
                  <div className="flex justify-between border-t border-border pt-3 text-base">
                    <dt>Total</dt>
                    <dd className="font-mono">{formatLKR(total)}</dd>
                  </div>
                </dl>

                <Link to="/checkout" className="btn-primary mt-6 w-full">Checkout</Link>
                <p className="mt-4 text-center font-mono text-[9px] uppercase leading-relaxed tracking-[0.18em] text-muted-foreground">
                  Pay by bank transfer after checkout
                </p>
              </div>
            </aside>
          </div>
        )}
      </div>
    </>
  );
}