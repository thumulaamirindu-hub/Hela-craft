import { useEffect, useState } from 'react';
import { db as base44 } from '@/api/localClient';
import AdminModal from '@/components/admin/AdminModal';
import ImageUploader from '@/components/admin/ImageUploader';
import { slugify } from '@/lib/format';

const emptyCategory = { name: '', slug: '', description: '', image: '', sort_order: 0 };

export default function CategoryForm({ open, onClose, category, onSaved }) {
  const [form, setForm] = useState(emptyCategory);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setForm(category ? { ...emptyCategory, ...category } : emptyCategory);
    setError('');
  }, [open, category]);

  const set = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        ...form,
        slug: form.slug || slugify(form.name),
        sort_order: Number(form.sort_order) || 0,
      };
      delete payload.id;
      delete payload.created_date;
      delete payload.updated_date;
      delete payload.created_by_id;

      if (category?.id) await base44.entities.Category.update(category.id, payload);
      else await base44.entities.Category.create(payload);
      onSaved();
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save the category.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminModal open={open} onClose={onClose} title={category?.id ? 'Edit category' : 'Add a category'}>
      <form onSubmit={save} className="space-y-5">
        <div>
          <label className="field-label">Name</label>
          <input required value={form.name} onChange={set('name')} className="field-input mt-2" />
        </div>
        <div>
          <label className="field-label">Description</label>
          <input value={form.description} onChange={set('description')} className="field-input mt-2" />
        </div>
        <div>
          <label className="field-label">Image</label>
          <div className="mt-2">
            <ImageUploader
              images={form.image ? [form.image] : []}
              multiple={false}
              onChange={(images) => setForm((current) => ({ ...current, image: images[0] || '' }))}
            />
          </div>
        </div>
        <div>
          <label className="field-label">Sort order</label>
          <input type="number" value={form.sort_order} onChange={set('sort_order')} className="field-input mt-2" />
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}

        <div className="flex justify-end gap-3 border-t border-border pt-5">
          <button type="button" onClick={onClose} className="btn-outline">Cancel</button>
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'Saving…' : 'Save category'}
          </button>
        </div>
      </form>
    </AdminModal>
  );
}