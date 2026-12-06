import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Check } from 'lucide-react';
import { db as base44 } from '@/api/localClient';
import PageHeader from '@/components/PageHeader';
import { unwrap } from '@/lib/data';

export default function Contact() {
  const [searchParams] = useSearchParams();
  const [settings, setSettings] = useState(null);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    topic: searchParams.get('topic') === 'artisan' ? 'artisan' : 'general',
    message: '',
  });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    base44.entities.StoreSetting.list().then((result) => setSettings(unwrap(result)[0] || null));
  }, []);

  const update = (field) => (event) => setForm({ ...form, [field]: event.target.value });

  const submit = async (event) => {
    event.preventDefault();
    setSending(true);
    setError('');
    try {
      await base44.entities.Inquiry.create(form);
      setSent(true);
    } catch (err) {
      setError(err.message || 'Could not send your message. Please try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Tell us what you are looking for"
        description="Questions about a piece, a commission, delivery, or joining HELA as an artisan — this reaches us directly."
      />

      <div className="container-page grid gap-12 py-12 md:grid-cols-12 md:py-16">
        <div className="md:col-span-7">
          {sent ? (
            <div className="border border-border bg-secondary/40 p-8">
              <Check className="h-6 w-6 text-primary" strokeWidth={1.5} />
              <h2 className="mt-4 font-heading text-3xl">Message received</h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
                Thank you, {form.name.split(' ')[0] || 'friend'}. We read every message ourselves and
                usually reply within one working day.
              </p>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-6">
              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label className="field-label" htmlFor="name">Your name</label>
                  <input id="name" required value={form.name} onChange={update('name')} className="field-input mt-2" />
                </div>
                <div>
                  <label className="field-label" htmlFor="email">Email</label>
                  <input id="email" type="email" required value={form.email} onChange={update('email')} className="field-input mt-2" />
                </div>
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label className="field-label" htmlFor="phone">Phone (optional)</label>
                  <input id="phone" value={form.phone} onChange={update('phone')} className="field-input mt-2" />
                </div>
                <div>
                  <label className="field-label" htmlFor="topic">About</label>
                  <select id="topic" value={form.topic} onChange={update('topic')} className="field-input mt-2">
                    <option value="general">A general question</option>
                    <option value="artisan">Joining HELA as an artisan</option>
                    <option value="order">An existing order</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="field-label" htmlFor="message">Message</label>
                <textarea
                  id="message"
                  required
                  rows={6}
                  value={form.message}
                  onChange={update('message')}
                  className="field-input mt-2 resize-none"
                  placeholder={form.topic === 'artisan' ? 'What do you make, and where is your workshop?' : 'How can we help?'}
                />
              </div>

              {error && <p className="text-sm text-destructive">{error}</p>}

              <button type="submit" disabled={sending} className="btn-primary">
                {sending ? 'Sending…' : 'Send message'}
              </button>
            </form>
          )}
        </div>

        <aside className="md:col-span-5 md:pl-10 md:border-l md:border-border">
          <p className="label-mono">Reach us directly</p>
          <div className="mt-5 space-y-5 text-sm">
            {settings?.email && (
              <div>
                <p className="field-label">Email</p>
                <a href={`mailto:${settings.email}`} className="mt-1.5 block text-base link-underline">
                  {settings.email}
                </a>
              </div>
            )}
            {settings?.phone && (
              <div>
                <p className="field-label">Phone</p>
                <a href={`tel:${settings.phone}`} className="mt-1.5 block text-base link-underline">
                  {settings.phone}
                </a>
              </div>
            )}
            {settings?.whatsapp && (
              <div>
                <p className="field-label">WhatsApp</p>
                <a
                  href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1.5 block text-base link-underline"
                >
                  Message us on WhatsApp
                </a>
              </div>
            )}
            {settings?.address && (
              <div>
                <p className="field-label">Workshop & studio</p>
                <p className="mt-1.5 text-base">{settings.address}</p>
              </div>
            )}
          </div>

          <div className="mt-8 border-t border-border pt-5">
            <p className="field-label">Replies</p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Monday to Saturday, 9am – 6pm. Artisan applications are reviewed with a workshop visit,
              so allow a little longer.
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}