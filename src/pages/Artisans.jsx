import { useEffect, useState } from 'react';
import { db as base44 } from '@/api/localClient';
import PageHeader from '@/components/PageHeader';
import ArtisanCard from '@/components/ArtisanCard';
import { unwrap } from '@/lib/data';

export default function Artisans() {
  const [artisans, setArtisans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.entities.Artisan
      .filter({ status: 'active' }, { limit: 60 })
      .then((result) => setArtisans(unwrap(result)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <PageHeader
        eyebrow="The makers"
        title="Meet the hands behind HELA"
        description="Carvers, weavers, potters and founders from across the island. Each of them is named on the pieces they make."
      />

      <div className="container-page py-12 md:py-16">
        {loading && <p className="text-sm text-muted-foreground">Loading artisans…</p>}

        {!loading && artisans.length === 0 && (
          <div className="border border-dashed border-border py-20 text-center">
            <p className="font-heading text-2xl">No artisans listed yet</p>
          </div>
        )}

        <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {artisans.map((artisan) => (
            <ArtisanCard key={artisan.id} artisan={artisan} />
          ))}
        </div>
      </div>
    </>
  );
}