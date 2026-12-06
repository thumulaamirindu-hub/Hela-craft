import { useEffect, useState } from 'react';
import { Mail, Trash2 } from 'lucide-react';
import { db as base44 } from '@/api/localClient';
import AdminHeader from '@/components/admin/AdminHeader';
import { formatDate } from '@/lib/format';
import { unwrap } from '@/lib/data';

const TOPICS = { general: 'General', artisan: 'Artisan application', order: 'Order question' };

export default function AdminMessages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    base44.entities.Inquiry.list({ sort: '-created_date', limit: 200 })
      .then((result) => setMessages(unwrap(result)))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const markRead = async (message) => {
    await base44.entities.Inquiry.update(message.id, { status: message.status === 'new' ? 'read' : 'new' });
    load();
  };

  const remove = async (message) => {
    if (!window.confirm('Delete this message?')) return;
    await base44.entities.Inquiry.delete(message.id);
    load();
  };

  return (
    <div className="space-y-6">
      <AdminHeader title="Messages" description="Enquiries from the contact form and artisan applications." />

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading messages…</p>
      ) : messages.length === 0 ? (
        <p className="border border-dashed border-border p-8 text-sm text-muted-foreground">No messages yet.</p>
      ) : (
        <div className="space-y-3">
          {messages.map((message) => (
            <div key={message.id} className={`border bg-card p-5 ${message.status === 'new' ? 'border-primary/40' : 'border-border'}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-heading text-xl leading-tight">{message.name}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {message.email}{message.phone ? ` · ${message.phone}` : ''}
                  </p>
                  <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
                    {TOPICS[message.topic] || 'General'} · {formatDate(message.created_date)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <a
                    href={`mailto:${message.email}?subject=Re: your message to HELA`}
                    className="flex items-center gap-1.5 border border-border px-3 py-2 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground hover:border-primary hover:text-primary"
                  >
                    <Mail className="h-3 w-3" /> Reply
                  </a>
                  <button onClick={() => markRead(message)} className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground hover:text-primary">
                    {message.status === 'new' ? 'Mark read' : 'Mark new'}
                  </button>
                  <button onClick={() => remove(message)} className="text-muted-foreground hover:text-destructive" aria-label="Delete message">
                    <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                </div>
              </div>
              <p className="mt-4 whitespace-pre-line border-t border-border pt-4 text-sm leading-relaxed">{message.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}