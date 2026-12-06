import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { db as base44 } from '@/api/localClient';
import AdminHeader from '@/components/admin/AdminHeader';
import ArtisanForm from '@/components/admin/ArtisanForm';
import { Image } from '@/components/ui/image';
import { unwrap } from '@/lib/data';

export default function AdminArtisans() {
  const [artisans, setArtisans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = () => {
    base44.entities.Artisan.list({ sort: '-created_date', limit: 200 })
      .then((result) => setArtisans(unwrap(result)))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const remove = async (artisan) => {
    if (!window.confirm(`Remove ${artisan.name} from the artisan list?`)) return;
    await base44.entities.Artisan.delete(artisan.id);
    load();
  };

  return (
    <div className="space-y-6">
      <AdminHeader title="Artisans" description="The makers behind the pieces. Add them before listing their work.">
        <button
          onClick={() => {
            setEditing(null);
            setOpen(true);
          }}
          className="btn-primary"
        >
          <Plus className="h-4 w-4" /> Add an artisan
        </button>
      </AdminHeader>

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading artisans…</p>
      ) : artisans.length === 0 ? (
        <p className="border border-dashed border-border p-8 text-sm text-muted-foreground">
          No artisans yet. Add the first maker.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {artisans.map((artisan) => (
            <div key={artisan.id} className="flex gap-4 border border-border bg-card p-4">
              <div className="h-20 w-16 shrink-0 bg-secondary">
                {artisan.photo && <Image src={artisan.photo} alt={artisan.name} className="h-full w-full" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-heading text-lg leading-tight">{artisan.name}</p>
                <p className="mt-1 text-xs text-muted-foreground">{artisan.craft} · {artisan.region}</p>
                <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                  {artisan.years_experience || 0} yrs · {artisan.status}
                </p>
                <div className="mt-3 flex gap-3">
                  <button
                    onClick={() => {
                      setEditing(artisan);
                      setOpen(true);
                    }}
                    className="text-muted-foreground hover:text-primary"
                    aria-label="Edit artisan"
                  >
                    <Pencil className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                  <button onClick={() => remove(artisan)} className="text-muted-foreground hover:text-destructive" aria-label="Delete artisan">
                    <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ArtisanForm open={open} onClose={() => setOpen(false)} artisan={editing} onSaved={load} />
    </div>
  );
}