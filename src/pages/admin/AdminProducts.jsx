import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { db as base44 } from '@/api/localClient';
import AdminHeader from '@/components/admin/AdminHeader';
import ProductForm from '@/components/admin/ProductForm';
import { Image } from '@/components/ui/image';
import { formatLKR } from '@/lib/format';
import { unwrap } from '@/lib/data';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [artisans, setArtisans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);

  const load = () => {
    base44.entities.Product.list({ sort: '-created_date', limit: 200 })
      .then((result) => setProducts(unwrap(result)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    base44.entities.Category.list({ sort: 'sort_order', limit: 50 }).then((result) => setCategories(unwrap(result)));
    base44.entities.Artisan.filter({ status: 'active' }, { limit: 100 }).then((result) => setArtisans(unwrap(result)));
  }, []);

  const openNew = () => {
    setEditing(null);
    setOpen(true);
  };

  const openEdit = (product) => {
    setEditing(product);
    setOpen(true);
  };

  const remove = async (product) => {
    if (!window.confirm(`Delete “${product.name}”? This cannot be undone.`)) return;
    await base44.entities.Product.delete(product.id);
    load();
  };

  const visible = products.filter((product) =>
    !search.trim() || product.name.toLowerCase().includes(search.trim().toLowerCase())
  );

  return (
    <div className="space-y-6">
      <AdminHeader title="Products" description="Everything in the archive — add, edit, price and stock.">
        <button onClick={openNew} className="btn-primary"><Plus className="h-4 w-4" /> Add a piece</button>
      </AdminHeader>

      <input
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Search products"
        className="field-input max-w-xs"
      />

      <div className="border border-border bg-card">
        {loading ? (
          <p className="px-5 py-8 text-sm text-muted-foreground">Loading products…</p>
        ) : visible.length === 0 ? (
          <p className="px-5 py-8 text-sm text-muted-foreground">No products yet. Add your first piece.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr className="border-b border-border text-left font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
                  <th className="px-5 py-3 font-normal">Piece</th>
                  <th className="px-5 py-3 font-normal">Category</th>
                  <th className="px-5 py-3 font-normal">Price</th>
                  <th className="px-5 py-3 font-normal">Stock</th>
                  <th className="px-5 py-3 font-normal">Status</th>
                  <th className="px-5 py-3 text-right font-normal">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((product) => (
                  <tr key={product.id} className="border-b border-border/60 last:border-b-0">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-10 shrink-0 bg-secondary">
                          {product.images?.[0] && <Image src={product.images[0]} alt={product.name} className="h-full w-full" />}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate">{product.name}</p>
                          <p className="font-mono text-[10px] text-muted-foreground">{product.artisan_name}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-muted-foreground">{product.category}</td>
                    <td className="px-5 py-3 font-mono text-xs">{formatLKR(product.price)}</td>
                    <td className={`px-5 py-3 font-mono text-xs ${Number(product.stock) <= 2 ? 'text-primary' : ''}`}>
                      {product.stock}
                    </td>
                    <td className="px-5 py-3">
                      <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                        {product.status}
                        {product.featured ? ' · featured' : ''}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-3">
                        <button onClick={() => openEdit(product)} className="text-muted-foreground hover:text-primary" aria-label="Edit">
                          <Pencil className="h-4 w-4" strokeWidth={1.5} />
                        </button>
                        <button onClick={() => remove(product)} className="text-muted-foreground hover:text-destructive" aria-label="Delete">
                          <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ProductForm
        open={open}
        onClose={() => setOpen(false)}
        product={editing}
        categories={categories}
        artisans={artisans}
        onSaved={load}
      />
    </div>
  );
}