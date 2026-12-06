import { useEffect, useState } from 'react';
import { db as base44 } from '@/api/localClient';
import AdminModal from '@/components/admin/AdminModal';
import ImageUploader from '@/components/admin/ImageUploader';
import { slugify } from '@/lib/format';

const emptyProduct = {
  name: '',
  slug: '',
  category: '',
  artisan_name: '',
  artisan_slug: '',
  region: '',
  price: '',
  stock: 1,
  status: 'active',
  featured: false,
  materials: '',
  dimensions: '',
  description: '',
  images: [],
  sku: '',
};

export default function ProductForm({ open, onClose, product, categories, artisans, onSaved }) {
  const [form, setForm] = useState(emptyProduct);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setForm(product ? { ...emptyProduct, ...product } : emptyProduct);
    setError('');
  }, [open, product]);

  const set = (field) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setForm((current) => ({ ...current, [field]: value }));
  };

  const chooseArtisan = (event) => {
    const artisan = artisans.find((item) => item.name === event.target.value);
    setForm((current) => ({
      ...current,
      artisan_name: artisan?.name || '',
      artisan_slug: artisan?.slug || '',
      region: current.region || artisan?.region || '',
    }));
  };

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        ...form,
        slug: form.slug || slugify(form.name),
        price: Number(form.price) || 0,
        stock: Number(form.stock) || 0,
        featured: Boolean(form.featured),
      };
      delete payload.id;
      delete payload.created_date;
      delete payload.updated_date;
      delete payload.created_by_id;

      if (product?.id) await base44.entities.Product.update(product.id, payload);
      else await base44.entities.Product.create(payload);
      onSaved();
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save the product.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminModal open={open} onClose={onClose} title={product?.id ? 'Edit piece' : 'Add a piece'} wide>
      <form onSubmit={save} className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="field-label">Name</label>
            <input required value={form.name} onChange={set('name')} className="field-input mt-2" />
          </div>

          <div>
            <label className="field-label">Category</label>
            <select value={form.category} onChange={set('category')} className="field-input mt-2">
              <option value="">Choose a category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.name}>{category.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="field-label">Artisan</label>
            <select value={form.artisan_name} onChange={chooseArtisan} className="field-input mt-2">
              <option value="">Choose an artisan</option>
              {artisans.map((artisan) => (
                <option key={artisan.id} value={artisan.name}>{artisan.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="field-label">Price (LKR)</label>
            <input required type="number" min="0" value={form.price} onChange={set('price')} className="field-input mt-2" />
          </div>

          <div>
            <label className="field-label">Stock</label>
            <input type="number" min="0" value={form.stock} onChange={set('stock')} className="field-input mt-2" />
          </div>

          <div>
            <label className="field-label">Region</label>
            <input value={form.region} onChange={set('region')} className="field-input mt-2" placeholder="Ambalangoda" />
          </div>

          <div>
            <label className="field-label">Status</label>
            <select value={form.status} onChange={set('status')} className="field-input mt-2">
              <option value="active">Active — visible in shop</option>
              <option value="draft">Draft — hidden</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          <div>
            <label className="field-label">Materials</label>
            <input value={form.materials} onChange={set('materials')} className="field-input mt-2" />
          </div>

          <div>
            <label className="field-label">Dimensions</label>
            <input value={form.dimensions} onChange={set('dimensions')} className="field-input mt-2" />
          </div>

          <div className="sm:col-span-2">
            <label className="field-label">Description</label>
            <textarea rows={4} value={form.description} onChange={set('description')} className="field-input mt-2 resize-none" />
          </div>

          <div className="sm:col-span-2">
            <label className="field-label">Photos</label>
            <div className="mt-2">
              <ImageUploader images={form.images || []} onChange={(images) => setForm((current) => ({ ...current, images }))} />
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm sm:col-span-2">
            <input type="checkbox" checked={Boolean(form.featured)} onChange={set('featured')} className="h-4 w-4 accent-[hsl(var(--primary))]" />
            Feature on the homepage
          </label>
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}

        <div className="flex justify-end gap-3 border-t border-border pt-5">
          <button type="button" onClick={onClose} className="btn-outline">Cancel</button>
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'Saving…' : 'Save piece'}
          </button>
        </div>
      </form>
    </AdminModal>
  );
}