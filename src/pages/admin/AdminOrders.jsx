import { useEffect, useState } from 'react';
import { db as base44 } from '@/api/localClient';
import AdminHeader from '@/components/admin/AdminHeader';
import OrderPanel from '@/components/admin/OrderPanel';
import { formatDate, formatLKR, orderStatusMeta } from '@/lib/format';
import { unwrap } from '@/lib/data';

const FILTERS = ['all', 'pending_payment', 'receipt_submitted', 'paid', 'shipped', 'delivered', 'cancelled'];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  const load = () => {
    setLoading(true);
    const options = { sort: '-created_date', limit: 200 };
    const request = filter === 'all'
      ? base44.entities.Order.list(options)
      : base44.entities.Order.filter({ status: filter }, options);
    request.then((result) => setOrders(unwrap(result))).finally(() => setLoading(false));
  };

  useEffect(load, [filter]);

  return (
    <div className="space-y-6">
      <AdminHeader title="Orders" description="Verify transfers, update status, and see who is waiting." />

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((value) => (
          <button
            key={value}
            onClick={() => setFilter(value)}
            className={`border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] transition-colors ${
              filter === value
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border text-muted-foreground hover:text-foreground'
            }`}
          >
            {value === 'all' ? 'All' : orderStatusMeta[value].label}
          </button>
        ))}
      </div>

      <div className="border border-border bg-card">
        {loading ? (
          <p className="px-5 py-8 text-sm text-muted-foreground">Loading orders…</p>
        ) : orders.length === 0 ? (
          <p className="px-5 py-8 text-sm text-muted-foreground">No orders in this view.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr className="border-b border-border text-left font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
                  <th className="px-5 py-3 font-normal">Order</th>
                  <th className="px-5 py-3 font-normal">Customer</th>
                  <th className="px-5 py-3 font-normal">Placed</th>
                  <th className="px-5 py-3 font-normal">Status</th>
                  <th className="px-5 py-3 text-right font-normal">Total</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => {
                  const meta = orderStatusMeta[order.status] || orderStatusMeta.pending_payment;
                  return (
                    <tr
                      key={order.id}
                      onClick={() => setSelected(order)}
                      className="cursor-pointer border-b border-border/60 transition-colors last:border-b-0 hover:bg-secondary/60"
                    >
                      <td className="px-5 py-3 font-mono text-xs">{order.order_number}</td>
                      <td className="px-5 py-3">
                        <span className="block">{order.customer_name}</span>
                        <span className="font-mono text-[10px] text-muted-foreground">{order.district}</span>
                      </td>
                      <td className="px-5 py-3 text-muted-foreground">{formatDate(order.created_date)}</td>
                      <td className="px-5 py-3">
                        <span className={`border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] ${meta.tone}`}>
                          {meta.label}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right font-mono text-xs">{formatLKR(order.total)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && (
        <OrderPanel
          order={selected}
          onClose={() => setSelected(null)}
          onUpdated={load}
        />
      )}
    </div>
  );
}