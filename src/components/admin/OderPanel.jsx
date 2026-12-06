import { useEffect, useState } from 'react';
import { db as base44 } from '@/api/localClient';
import AdminModal from '@/components/admin/AdminModal';
import { formatDate, formatLKR, orderStatusMeta, orderStatusOptions } from '@/lib/format';
import { unwrap } from '@/lib/data';

export default function OrderPanel({ order, onClose, onUpdated }) {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState(order.status);
  const [notes, setNotes] = useState(order.admin_notes || '');
  const [receiptUrl, setReceiptUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    base44.entities.OrderItem.filter({ order_id: order.id }).then((result) => setItems(unwrap(result)));
  }, [order.id]);

  useEffect(() => {
    if (!order.receipt_file_uri) return;
    base44.integrations.Core.CreateFileSignedUrl({ file_uri: order.receipt_file_uri })
      .then(({ signed_url }) => setReceiptUrl(signed_url))
      .catch(() => setReceiptUrl(''));
  }, [order.receipt_file_uri]);

  const save = async () => {
    setSaving(true);
    setError('');
    try {
      const payload = { status, admin_notes: notes };
      if (status === 'paid' && !order.paid_date) payload.paid_date = new Date().toISOString();
      await base44.entities.Order.update(order.id, payload);
      onUpdated();
      onClose();
    } catch (err) {
      setError(err.message || 'Could not update the order.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminModal open onClose={onClose} title={`Order ${order.order_number}`} description={formatDate(order.created_date)} wide>
      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Customer</p>
          <div className="mt-2 space-y-1 text-sm">
            <p>{order.customer_name}</p>
            <p className="text-muted-foreground">{order.email}</p>
            <p className="text-muted-foreground">{order.phone}</p>
            <p className="mt-3 leading-relaxed">
              {order.address}<br />
              {order.city}, {order.district}
            </p>
            {order.notes && <p className="mt-3 border-l border-border pl-3 text-xs text-muted-foreground">{order.notes}</p>}
          </div>
        </div>

        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Items</p>
          <ul className="mt-2 space-y-2 text-sm">
            {items.map((item) => (
              <li key={item.id} className="flex justify-between gap-3 border-b border-border/60 pb-2">
                <span className="min-w-0">
                  <span className="block truncate">{item.product_name}</span>
                  <span className="font-mono text-[10px] text-muted-foreground">× {item.quantity}</span>
                </span>
                <span className="whitespace-nowrap font-mono text-xs">{formatLKR(item.price * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-3 space-y-1.5 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Subtotal</dt>
              <dd className="font-mono text-xs">{formatLKR(order.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Delivery</dt>
              <dd className="font-mono text-xs">{formatLKR(order.delivery_fee)}</dd>
            </div>
            <div className="flex justify-between border-t border-border pt-2 text-base">
              <dt>Total</dt>
              <dd className="font-mono">{formatLKR(order.total)}</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="mt-6 grid gap-5 border-t border-border pt-5 md:grid-cols-2">
        <div>
          <label className="field-label">Status</label>
          <select value={status} onChange={(event) => setStatus(event.target.value)} className="field-input mt-2">
            {orderStatusOptions.map((value) => (
              <option key={value} value={value}>{orderStatusMeta[value].label}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="field-label">Bank slip</label>
          {order.receipt_file_uri ? (
            receiptUrl ? (
              <a href={receiptUrl} target="_blank" rel="noreferrer" className="btn-outline mt-2 w-full">
                Open slip
              </a>
            ) : (
              <p className="mt-3 text-xs text-muted-foreground">Preparing secure link…</p>
            )
          ) : (
            <p className="mt-3 text-xs text-muted-foreground">No slip uploaded yet.</p>
          )}
        </div>

        <div className="md:col-span-2">
          <label className="field-label">Internal note</label>
          <textarea rows={3} value={notes} onChange={(event) => setNotes(event.target.value)} className="field-input mt-2 resize-none" />
        </div>
      </div>

      {error && <p className="mt-3 text-sm text-destructive">{error}</p>}

      <div className="mt-5 flex justify-end gap-3 border-t border-border pt-5">
        <button onClick={onClose} className="btn-outline">Close</button>
        <button onClick={save} disabled={saving} className="btn-primary">
          {saving ? 'Saving…' : 'Update order'}
        </button>
      </div>
    </AdminModal>
  );
}