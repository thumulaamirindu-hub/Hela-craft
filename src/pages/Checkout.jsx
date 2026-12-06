import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { db as base44 } from '@/api/localClient';
import PageHeader from '@/components/PageHeader';
import { useCart } from '@/context/CartContext';
import { formatLKR, SRI_LANKA_DISTRICTS } from '@/lib/format';
import { unwrap } from '@/lib/data';

const EMPTY_FORM = {
  full_name: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  district: 'Colombo',
  notes: '',
};

export default function Checkout() {
  const { items, cartTotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY_FORM);
  const [settings, setSettings] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    base44.entities.StoreSetting.list().then((result) => setSettings(unwrap(result)[0] || null));
  }, []);

  const baseFee = Number(settings?.delivery_fee ?? 450);
  const freeOver = Number(settings?.free_delivery_over ?? 0);
  const deliveryFee = cartTotal > 0 && !(freeOver > 0 && cartTotal >= freeOver) ? baseFee : 0;
  const total = cartTotal + deliveryFee;

  const update = (field) => (event) => setForm({ ...form, [field]: event.target.value });

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const response = await base44.functions.invoke('placeOrder', {
        items: items.map((item) => ({ product_id: item.product_id, quantity: item.quantity })),
        customer: form,
      });
      const data = response.data || {};
      if (data.error) throw new Error(data.error);
      sessionStorage.setItem('hela_last_order', JSON.stringify({ order: data.order, settings: data.settings }));
      clearCart();
      navigate(`/order/${data.order.order_number}`);
    } catch (err) {
      setError(err?.response?.data?.error || err.message || 'Could not place the order. Please try again.');
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="container-page py-24 text-center">
        <h1 className="font-heading text-4xl">Your cart is empty</h1>
        <p className="mt-3 text-sm text-muted-foreground">Choose a piece before checking out.</p>
        <Link to="/shop" className="btn-primary mt-8">Browse the shop</Link>
      </div>
    );
  }

  return (
    <>
      <PageHeader eyebrow="Checkout" title="Where should it go?" description="No account needed. We use these details for delivery only." />

      <div className="container-page grid gap-12 py-10 lg:grid-cols-12 md:py-14">
        <form onSubmit={submit} className="space-y-6 lg:col-span-7">
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label className="field-label" htmlFor="full_name">Full name</label>
              <input id="full_name" required value={form.full_name} onChange={update('full_name')} className="field-input mt-2" />
            </div>
            <div>
              <label className="field-label" htmlFor="email">Email</label>
              <input id="email" type="email" required value={form.email} onChange={update('email')} className="field-input mt-2" />
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label className="field-label" htmlFor="phone">Phone</label>
              <input id="phone" required value={form.phone} onChange={update('phone')} className="field-input mt-2" placeholder="07X XXX XXXX" />
            </div>
            <div>
              <label className="field-label" htmlFor="district">District</label>
              <select id="district" required value={form.district} onChange={update('district')} className="field-input mt-2">
                {SRI_LANKA_DISTRICTS.map((district) => (
                  <option key={district} value={district}>{district}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="field-label" htmlFor="address">Delivery address</label>
            <textarea
              id="address"
              required
              rows={3}
              value={form.address}
              onChange={update('address')}
              className="field-input mt-2 resize-none"
              placeholder="House number, street, landmark"
            />
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label className="field-label" htmlFor="city">Town / city</label>
              <input id="city" required value={form.city} onChange={update('city')} className="field-input mt-2" />
            </div>
            <div>
              <label className="field-label" htmlFor="notes">Note for us (optional)</label>
              <input id="notes" value={form.notes} onChange={update('notes')} className="field-input mt-2" />
            </div>
          </div>

          <div className="border border-border bg-secondary/40 p-5 text-sm leading-relaxed text-muted-foreground">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-foreground">Payment: bank transfer</p>
            <p className="mt-2">
              After placing the order you will see our bank details. Transfer the total, then upload the
              slip on the confirmation page so we can verify it and dispatch.
            </p>
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <button type="submit" disabled={submitting} className="btn-primary w-full sm:w-auto">
            {submitting ? 'Placing order…' : 'Place order'}
          </button>
        </form>

        <aside className="lg:col-span-5">
          <div className="border border-border bg-card p-6">
            <h2 className="font-heading text-2xl">Your order</h2>
            <ul className="mt-4 space-y-3 border-b border-border pb-4 text-sm">
              {items.map((item) => (
                <li key={item.product_id} className="flex justify-between gap-3">
                  <span className="min-w-0">
                    <span className="block truncate">{item.name}</span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                      × {item.quantity}
                    </span>
                  </span>
                  <span className="whitespace-nowrap font-mono">{formatLKR(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Subtotal</dt>
                <dd className="font-mono">{formatLKR(cartTotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Delivery</dt>
                <dd className="font-mono">{deliveryFee === 0 ? 'Free' : formatLKR(deliveryFee)}</dd>
              </div>
              <div className="flex justify-between border-t border-border pt-3 text-base">
                <dt>Total</dt>
                <dd className="font-mono">{formatLKR(total)}</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </>
  );
}