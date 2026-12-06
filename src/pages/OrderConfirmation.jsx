import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, Upload } from 'lucide-react';
import { db as base44 } from '@/api/localClient';
import CopyField from '@/components/CopyField';
import OrderStatusStrip from '@/components/OrderStatusStrip';
import { formatLKR, orderStatusMeta } from '@/lib/format';

const readStoredOrder = () => {
  try {
    return JSON.parse(sessionStorage.getItem('hela_last_order')) || null;
  } catch {
    return null;
  }
};

export default function OrderConfirmation() {
  const { orderNumber } = useParams();
  const stored = useMemo(readStoredOrder, []);
  const [order, setOrder] = useState(stored?.order || null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const settings = stored?.settings || {};
  const matches = order?.order_number === orderNumber;

  const uploadReceipt = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    setMessage('');
    try {
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
      const response = await base44.functions.invoke('submitReceipt', {
        order_number: order.order_number,
        email: order.email,
        file_uri,
      });
      if (response.data?.error) throw new Error(response.data.error);
      setOrder(response.data.order);
      sessionStorage.setItem(
        'hela_last_order',
        JSON.stringify({ order: response.data.order, settings })
      );
      setMessage('Slip received. We will verify the transfer and update your order.');
    } catch (err) {
      setError(err?.response?.data?.error || err.message || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  if (!matches) {
    return (
      <div className="container-page py-24 text-center">
        <h1 className="font-heading text-4xl">Order {orderNumber}</h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground">
          We cannot show this order in this browser. Enter your order number and email to look it up.
        </p>
        <Link to="/track-order" className="btn-primary mt-8">Track this order</Link>
      </div>
    );
  }

  const meta = orderStatusMeta[order.status] || orderStatusMeta.pending_payment;
  const canUpload = ['pending_payment', 'receipt_submitted'].includes(order.status);

  return (
    <div className="container-page py-10 md:py-14">
      <div className="grid gap-10 md:grid-cols-12 md:gap-16">
        <div className="md:col-span-7">
          <p className="label-mono">Thank you</p>
          <h1 className="mt-3 font-heading text-4xl font-light leading-[1.03] md:text-5xl">
            Your order is reserved.
          </h1>
          <p className="mt-4 max-w-lg text-[17px] leading-relaxed text-muted-foreground">
            Transfer the total to the account below, then upload your slip so we can verify it.
            Your piece stays reserved while the transfer clears.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <p className="font-mono text-sm">Order {order.order_number}</p>
            <span className={`border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.16em] ${meta.tone}`}>
              {meta.label}
            </span>
          </div>

          <div className="mt-8">
            <OrderStatusStrip status={order.status} />
          </div>

          <div className="mt-10 border border-border bg-card p-6">
            <p className="field-label">Transfer to</p>
            <div className="mt-3">
              <CopyField label="Bank" value={settings.bank_name} />
              <CopyField label="Branch" value={settings.bank_branch} />
              <CopyField label="Account name" value={settings.account_name} />
              <CopyField label="Account number" value={settings.account_number} />
              <CopyField label="Amount" value={formatLKR(order.total)} />
              <CopyField label="Reference" value={order.order_number} />
            </div>
            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
              Please use the order number as the transfer reference so we can match your payment.
            </p>
          </div>

          {canUpload && (
            <div className="mt-8">
              <p className="field-label">Already transferred?</p>
              <label className="mt-3 flex cursor-pointer items-center justify-between gap-4 border border-dashed border-border px-5 py-5 transition-colors hover:border-primary">
                <span className="flex items-center gap-3 text-sm">
                  <Upload className="h-4 w-4 text-primary" strokeWidth={1.5} />
                  {uploading ? 'Uploading…' : 'Upload the bank transfer slip'}
                </span>
                <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
                  JPG or PDF
                </span>
                <input type="file" accept="image/*,application/pdf" className="hidden" onChange={uploadReceipt} disabled={uploading} />
              </label>
              <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
                Stored privately — only the HELA team can open it
              </p>
              {message && (
                <p className="mt-3 flex items-center gap-2 text-sm text-primary">
                  <Check className="h-4 w-4" /> {message}
                </p>
              )}
              {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
            </div>
          )}
        </div>

        <aside className="md:col-span-5">
          <div className="border border-border bg-secondary/30 p-6">
            <h2 className="font-heading text-2xl">Order summary</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between border-b border-border pb-3">
                <dt className="text-muted-foreground">Total</dt>
                <dd className="font-mono">{formatLKR(order.total)}</dd>
              </div>
              <div>
                <dt className="field-label">Delivering to</dt>
                <dd className="mt-1.5 leading-relaxed">
                  {order.customer_name}<br />
                  {order.address}<br />
                  {order.city}, {order.district}<br />
                  {order.phone}
                </dd>
              </div>
            </dl>
            <p className="mt-5 border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">
              A copy of the order number is all you need to track this later.
            </p>
            <Link to="/track-order" className="btn-outline mt-5 w-full">Track this order</Link>
          </div>
        </aside>
      </div>
    </div>
  );
}