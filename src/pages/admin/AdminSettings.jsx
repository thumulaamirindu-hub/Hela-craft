import { useEffect, useState } from 'react';
import { db as base44 } from '@/api/localClient';
import AdminHeader from '@/components/admin/AdminHeader';
import { unwrap } from '@/lib/data';

const FIELDS = [
  { key: 'store_name', label: 'Store name', section: 'Store' },
  { key: 'email', label: 'Email', section: 'Store' },
  { key: 'phone', label: 'Phone', section: 'Store' },
  { key: 'whatsapp', label: 'WhatsApp number (with country code)', section: 'Store' },
  { key: 'instagram', label: 'Instagram handle', section: 'Store' },
  { key: 'address', label: 'Address shown on contact page', section: 'Store' },
  { key: 'bank_name', label: 'Bank', section: 'Bank transfer' },
  { key: 'bank_branch', label: 'Branch', section: 'Bank transfer' },
  { key: 'account_name', label: 'Account name', section: 'Bank transfer' },
  { key: 'account_number', label: 'Account number', section: 'Bank transfer' },
  { key: 'delivery_fee', label: 'Delivery fee (LKR)', section: 'Delivery', type: 'number' },
  { key: 'free_delivery_over', label: 'Free delivery over (LKR, 0 to disable)', section: 'Delivery', type: 'number' },
];

export default function AdminSettings() {
  const [settings, setSettings] = useState(null);
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    base44.entities.StoreSetting.list()
      .then((result) => {
        const current = unwrap(result)[0] || null;
        setSettings(current);
        setForm(current || { delivery_fee: 450, free_delivery_over: 15000, store_name: 'HELA' });
      })
      .finally(() => setLoading(false));
  }, []);

  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const payload = { ...form };
      ['id', 'created_date', 'updated_date', 'created_by_id'].forEach((key) => delete payload[key]);
      payload.delivery_fee = Number(form.delivery_fee) || 0;
      payload.free_delivery_over = Number(form.free_delivery_over) || 0;

      if (settings?.id) await base44.entities.StoreSetting.update(settings.id, payload);
      else {
        const created = await base44.entities.StoreSetting.create(payload);
        setSettings(created);
      }
      setMessage('Saved. Your storefront and checkout now use these details.');
    } catch (err) {
      setError(err.message || 'Could not save settings.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="text-sm text-muted-foreground">Loading settings…</p>;

  const sections = ['Store', 'Bank transfer', 'Delivery'];

  return (
    <div className="space-y-6">
      <AdminHeader title="Settings" description="Bank details, contact info and delivery charges used across the store." />

      <form onSubmit={save} className="max-w-3xl space-y-8">
        {sections.map((section) => (
          <div key={section} className="border border-border bg-card p-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{section}</p>
            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              {FIELDS.filter((field) => field.section === section).map((field) => (
                <div key={field.key} className={field.key === 'address' ? 'sm:col-span-2' : ''}>
                  <label className="field-label">{field.label}</label>
                  <input
                    type={field.type || 'text'}
                    value={form[field.key] ?? ''}
                    onChange={set(field.key)}
                    className="field-input mt-2"
                  />
                </div>
              ))}
            </div>
          </div>
        ))}

        {message && <p className="text-sm text-primary">{message}</p>}
        {error && <p className="text-sm text-destructive">{error}</p>}

        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? 'Saving…' : 'Save settings'}
        </button>
      </form>
    </div>
  );
}