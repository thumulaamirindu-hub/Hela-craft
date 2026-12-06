import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { db as base44 } from '@/api/localClient';
import AdminHeader from '@/components/admin/AdminHeader';
import CategoryForm from '@/components/admin/CategoryForm';
import { Image } from '@/components/ui/image';
import { unwrap } from '@/lib/data';

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [counts, setCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = () => {
    base44.entities.Category.list({ sort: 'sort_order', limit: 50 })
      .then(async (result) => {
        const list = unwrap(result);
        setCategories(list);
        const productCounts = await Promise.all(
          list.map((category) => base44.entities.Product.count({ category: category.name, status: 'active' }))
        );
        setCounts(Object.fromEntries(list.map((category, index) => [category.id, productCounts[index]])));
      })
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const remove = async (category) => {
    if (!window.confirm(`Delete the “${category.name}” category? Products keep their label.`)) return;
    await base44.entities.Category.delete(category.id);
    load();
  };

  return (
    <div className="space-y-6">
      <AdminHeader title="Categories" description="The traditions customers browse by.">
        <button
          onClick={() => {
            setEditing(null);
            setOpen(true);
          }}
          className="btn-primary"
        >
          <Plus className="h-4 w-4" /> Add a category
        </button>
      </AdminHeader>

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading categories…</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((category) => (
            <div key={category.id} className="border border-border bg-card">
              <div className="h-32 bg-secondary">
                {category.image && <Image src={category.image} alt={category.name} className="h-full w-full" />}
              </div>
              <div className="flex items-start justify-between gap-3 p-4">
                <div className="min-w-0">
                  <p className="font-heading text-lg leading-tight">{category.name}</p>
                  <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{category.description}</p>
                  <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                    {counts[category.id] ?? 0} pieces
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button
                    onClick={() => {
                      setEditing(category);
                      setOpen(true);
                    }}
                    className="text-muted-foreground hover:text-primary"
                    aria-label="Edit category"
                  >
                    <Pencil className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                  <button onClick={() => remove(category)} className="text-muted-foreground hover:text-destructive" aria-label="Delete category">
                    <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <CategoryForm open={open} onClose={() => setOpen(false)} category={editing} onSaved={load} />
    </div>
  );
}