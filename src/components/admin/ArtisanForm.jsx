import { useEffect, useState } from 'react';
import { db as base44 } from '@/api/localClient';
import AdminModal from '@/components/admin/AdminModal';
import ImageUploader from '@/components/admin/ImageUploader';
import { slugify } from '@/lib/format';

const emptyArtisan = {
  name: '',
  slug: '',
  craft: '',
  region: '',
  bio: '',
  story: '',
  years_experience: '',
  phone: '',
  photo: '',
  status: 'active',
};

export default function ArtisanForm({ open, onClose, artisan, onSaved }) {
  const [form, setForm] = useState(emptyArtisan);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setForm(artisan ? { ...emptyArtisan, ...artisan } : emptyArtisan);
    setError('');
  }, [open, artisan]);

  const set = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        ...form,
        slug: form.slug || slugify(form.name),
        years_experience: Number(form.years_experience) || 0,
      };
      delete payload.id;
      delete payload.created_date;
      delete payload.updated_date;
      delete payload.created_by_id;

      if (artisan?.id) await base44.entities.Artisan.update(artisan.id, payload);
      else await base44.entities.Artisan.create(payload);
      onSaved();
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save the artisan.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminModal open={open} onClose={onClose} title={artisan?.id ? 'Edit artisan' : 'Add an artisan'}>
      <form onSubmit={save} className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="field-label">Name</label>
            <input required value={form.name} onChange={set('name')} className="field-input mt-2" />
          </div>
          <div>
            <label className="field-label">Craft</label>
            <input value={form.craft} onChange={set('craft')} className="field-input mt-2" placeholder="Mask carving" />
          </div>
          <div>
            <label className="field-label">Region</label>
            <input value={form.region} onChange={set('region')} className="field-input mt-2" placeholder="Ambalangoda" />
          </div>
          <div>
            <label className="field-label">Years of experience</label>
            <input type="number" min="0" value={form.years_experience} onChange={set('years_experience')} className="field-input mt-2" />
          </div>
          <div>
            <label className="field-label">Phone (private)</label>
            <input value={form.phone} onChange={set('phone')} className="field-input mt-2" />
          </div>
          <div className="sm:col-span-2">
            <label className="field-label">Short summary</label>
            <input value={form.bio} onChange={set('bio')} className="field-input mt-2" />
          </div>
          <div className="sm:col-span-2">
            <label className="field-label">Story</label>
            <textarea rows={4} value={form.story} onChange={set('story')} className="field-input mt-2 resize-none" />
          </div>
          <div className="sm:col-span-2">
            <label className="field-label">Photo</label>
            <div className="mt-2">
              <ImageUploader
                images={form.photo ? [form.photo] : []}
                multiple={false}
                onChange={(images) => setForm((current) => ({ ...current, photo: images[0] || '' }))}
              />
            </div>
          </div>
          <div>
            <label className="field-label">Show on site</label>
            <select value={form.status} onChange={set('status')} className="field-input mt-2">
              <option value="active">Active</option>
              <option value="hidden">Hidden</option>
            </select>
          </div>
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}

        <div className="flex justify-end gap-3 border-t border-border pt-5">
          <button type="button" onClick={onClose} className="btn-outline">Cancel</button>
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'Saving…' : 'Save artisan'}
          </button>
        </div>
      </form>
    </AdminModal>
  );
}