import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { db as base44 } from '@/api/localClient';
import AdminHeader from '@/components/admin/AdminHeader';
import StatCard from '@/components/admin/StatCard';
import { formatDate, formatLKR, orderStatusMeta } from '@/lib/format';
import { unwrap } from '@/lib/data';

const PAID = ['paid', 'shipped', 'delivered'];

const monthKey = (date) => `${date.getFullYear()}-${date.getMonth()}`;

export default function AdminDashboard() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [newMessages, setNewMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      base44.entities.Order.list({ sort: '-created_date', limit: 200 }),
      base44.entities.Product.list({ sort: '-created_date', limit: 200 }),
      base44.entities.Inquiry.filter({ status: 'new' }),
    ])
      .then(([orderResult, productResult, inquiryResult]) => {
        setOrders(unwrap(orderResult));
        setProducts(unwrap(productResult));
        setNewMessages(unwrap(inquiryResult));
      })
      .finally(() => setLoading(false));
  }, []);

  const paidOrders = orders.filter((order) => PAID.includes(order.status));
  const revenue = paidOrders.reduce((sum, order) => sum + Number(order.total || 0), 0);
  const awaiting = orders.filter((order) => ['pending_payment', 'receipt_submitted'].includes(order.status));
  const awaitingValue = awaiting.reduce((sum, order) => sum + Number(order.total || 0), 0);

  const now = new Date();
  const thisMonth = paidOrders
    .filter((order) => monthKey(new Date(order.created_date)) === monthKey(now))
    .reduce((sum, order) => sum + Number(order.total || 0), 0);

  const chart = [...Array(6)].map((_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
    const value = paidOrders
      .filter((order) => monthKey(new Date(order.created_date)) === monthKey(date))
      .reduce((sum, order) => sum + Number(order.total || 0), 0);
    return {
      month: date.toLocaleString('en', { month: 'short' }),
      revenue: value,
    };
  });

  const lowStock = products
    .filter((product) => product.status === 'active' && Number(product.stock) <= 2)
    .slice(0, 5);

  const needsAction = orders.filter((order) => order.status === 'receipt_submitted').slice(0, 4);

  return (
    <div className="space-y-8">
      <AdminHeader title="Dashboard" description="Everything sold, owed and waiting on you.">
        <Link to="/admin/products" className="btn-primary">Add a piece</Link>
      </AdminHeader>

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading your numbers…</p>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Paid revenue" value={formatLKR(revenue)} hint={`${paidOrders.length} paid orders`} />
            <StatCard label="This month" value={formatLKR(thisMonth)} hint={now.toLocaleString('en', { month: 'long', year: 'numeric' })} />
            <StatCard
              label="Awaiting payment"
              value={formatLKR(awaitingValue)}
              hint={`${awaiting.length} orders to verify`}
              tone={awaiting.length ? 'alert' : 'default'}
            />
            <StatCard
              label="Pieces listed"
              value={products.filter((product) => product.status === 'active').length}
              hint={`${products.length} total in catalogue`}
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="border border-border bg-card p-5 lg:col-span-2">
              <div className="flex items-baseline justify-between">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                  Revenue, last 6 months
                </p>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">LKR</p>
              </div>
              <div className="mt-4 h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chart} margin={{ top: 4, right: 4, left: -18, bottom: 0 }}>
                    <CartesianGrid stroke="hsl(var(--border))" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
                    <Tooltip
                      formatter={(value) => formatLKR(value)}
                      contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', fontSize: 12 }}
                    />
                    <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="border border-border bg-card p-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Needs your attention</p>
              <ul className="mt-4 space-y-3 text-sm">
                <li className="flex items-center justify-between gap-2">
                  <Link to="/admin/orders" className="hover:text-primary">Slips to verify</Link>
                  <span className="font-mono">{needsAction.length}</span>
                </li>
                <li className="flex items-center justify-between gap-2">
                  <Link to="/admin/messages" className="hover:text-primary">Unread messages</Link>
                  <span className="font-mono">{newMessages.length}</span>
                </li>
                <li className="flex items-center justify-between gap-2">
                  <Link to="/admin/products" className="hover:text-primary">Low or out of stock</Link>
                  <span className="font-mono">{lowStock.length}</span>
                </li>
              </ul>

              {lowStock.length > 0 && (
                <div className="mt-5 border-t border-border pt-4">
                  <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">Low stock</p>
                  <ul className="mt-2 space-y-1.5 text-xs">
                    {lowStock.map((product) => (
                      <li key={product.id} className="flex justify-between gap-2">
                        <span className="truncate">{product.name}</span>
                        <span className="font-mono">{product.stock}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          <div className="border border-border bg-card">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Recent orders</p>
              <Link to="/admin/orders" className="font-mono text-[10px] uppercase tracking-[0.18em] text-primary hover:underline">
                All orders →
              </Link>
            </div>

            {orders.length === 0 ? (
              <p className="px-5 py-8 text-sm text-muted-foreground">No orders yet. Share the shop and they will appear here.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[620px] text-sm">
                  <thead>
                    <tr className="border-b border-border text-left font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
                      <th className="px-5 py-3 font-normal">Order</th>
                      <th className="px-5 py-3 font-normal">Customer</th>
                      <th className="px-5 py-3 font-normal">Date</th>
                      <th className="px-5 py-3 font-normal">Status</th>
                      <th className="px-5 py-3 text-right font-normal">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.slice(0, 6).map((order) => {
                      const meta = orderStatusMeta[order.status] || orderStatusMeta.pending_payment;
                      return (
                        <tr key={order.id} className="border-b border-border/60 last:border-b-0">
                          <td className="px-5 py-3 font-mono text-xs">{order.order_number}</td>
                          <td className="px-5 py-3">{order.customer_name}</td>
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
        </>
      )}
    </div>
  );
}