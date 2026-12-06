import { useState } from 'react';
import { Link } from 'react-router-dom';
import { db as base44 } from '@/api/localClient';
import PageHeader from '@/components/PageHeader';
import OrderStatusStrip from '@/components/OrderStatusStrip';
import { Image } from '@/components/ui/image';
import { formatDate, formatLKR, orderStatusMeta } from '@/lib/format';

export default function TrackOrder() {
  const [form, setForm] = useState({ order_number: '', email: '' });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const response = await base44.functions.invoke('lookupOrder', form);
      if (response.data?.error) throw new Error(response.data.error);
      setResult(response.data);
    } catch (err) {
      setError(err?.response?.data?.error || err.message || 'Could not find that order.');
    } finally {
      setLoading(false);
    }
  };

  const order = result?.order;
  const meta = order ? orderStatusMeta[order.status] || orderStatusMeta.pending_payment : null;

  return (
    <>
      <PageHeader
        eyebrow="Order tracking"
        title="Where is my piece?"
        description="Enter your order number and the email you used at checkout to see its status."
      />

      <div className="container-page py-10 md:py-14">
        <form onSubmit={submit} className="grid max-w-2xl gap-4 border border-border bg-card p-6 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <div>
            <label className="field-label" htmlFor="order_number">Order number</label>
            <input
              id="order_number"
              required
              value={form.order_number}
              onChange={(event) => setForm({ ...form, order_number: event.target.value })}
              placeholder="HELA-1001"
              className="field-input mt-2"
            />
          </div>
          <div>
            <label className="field-label" htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              required
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              className="field-input mt-2"
            />
          </div>
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Looking…' : 'Find order'}
          </button>
        </form>

        {error && <p className="mt-5 max-w-2xl text-sm text-destructive">{error}</p>}

        {order && (
          <div className="mt-10 max-w-3xl border border-border">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border p-6">
              <div>
                <p className="label-mono">Order</p>
                <p className="mt-1 font-heading text-2xl">{order.order_number}</p>
                <p className="mt-1 text-xs text-muted-foreground">Placed {formatDate(order.created_date)}</p>
              </div>
              <span className={`border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.16em] ${meta.tone}`}>
                {meta.label}
              </span>
            </div>

            <div className="p-6">
              <OrderStatusStrip status={order.status} />
            </div>

            <ul className="border-t border-border">
              {(result.items || []).map((item) => (
                <li key={item.id} className="flex gap-4 border-b border-border p-6 last:border-b-0">
                  <Link to={`/product/${item.product_slug}`} className="w-16 shrink-0 bg-secondary">
                    <Image src={item.image} alt={item.product_name} className="aspect-[4/5] w-full" />
                  </Link>
                  <div className="flex flex-1 items-start justify-between gap-3">
                    <div>
                      <p className="font-heading text-lg leading-tight">{item.product_name}</p>
                      <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                        × {item.quantity} · {item.artisan_name}
                      </p>
                    </div>
                    <p className="whitespace-nowrap font-mono text-sm">{formatLKR(item.price * item.quantity)}</p>
                  </div>
                </li>
              ))}
            </ul>

            <dl className="space-y-2 border-t border-border p-6 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Subtotal</dt>
                <dd className="font-mono">{formatLKR(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Delivery</dt>
                <dd className="font-mono">{order.delivery_fee === 0 ? 'Free' : formatLKR(order.delivery_fee)}</dd>
              </div>
              <div className="flex justify-between border-t border-border pt-2 text-base">
                <dt>Total</dt>
                <dd className="font-mono">{formatLKR(order.total)}</dd>
              </div>
            </dl>

            {['pending_payment', 'receipt_submitted'].includes(order.status) && result.settings?.account_number && (
              <div className="border-t border-border bg-secondary/40 p-6 text-sm">
                <p className="field-label">Transfer to</p>
                <p className="mt-2 leading-relaxed">
                  {result.settings.bank_name} · {result.settings.account_name}<br />
                  <span className="font-mono">{result.settings.account_number}</span><br />
                  Reference: <span className="font-mono">{order.order_number}</span>
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}