import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { db as base44 } from '@/api/localClient';
import PageHeader from '@/components/PageHeader';
import ProductCard from '@/components/ProductCard';
import { unwrap } from '@/lib/data';

const SORTS = [
  { value: '-created_date', label: 'Newest first' },
  { value: 'price', label: 'Price: low to high' },
  { value: '-price', label: 'Price: high to low' },
];

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get('category') || 'All';

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [sort, setSort] = useState('-created_date');

  useEffect(() => {
    base44.entities.Category.list({ sort: 'sort_order', limit: 50 }).then((result) =>
      setCategories(unwrap(result))
    );
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(search.trim()), 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const query = { status: 'active' };
    if (category !== 'All') query.category = category;
    if (debounced) query.name = { $regex: debounced };

    base44.entities.Product
      .filter(query, { sort, limit: 100 })
      .then((result) => {
        if (active) setProducts(unwrap(result));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [category, debounced, sort]);

  const categoryNames = useMemo(
    () => ['All', ...categories.map((item) => item.name)],
    [categories]
  );

  const selectCategory = (name) => {
    const next = new URLSearchParams(searchParams);
    if (name === 'All') next.delete('category');
    else next.set('category', name);
    setSearchParams(next, { replace: true });
  };

  return (
    <>
      <PageHeader
        eyebrow="Shop"
        title="The archive of handmade things"
        description="Every piece is made by hand, in small numbers, by an artisan we can name. Choose a tradition below, or browse the whole collection."
      />

      <div className="container-page py-10 md:py-14">
        <div className="flex flex-col gap-6 border-b border-border pb-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {categoryNames.map((name) => (
              <button
                key={name}
                onClick={() => selectCategory(name)}
                className={`border px-4 py-2 font-mono text-[10px] uppercase tracking-[0.18em] transition-colors ${
                  category === name
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border text-muted-foreground hover:border-foreground hover:text-foreground'
                }`}
              >
                {name}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" strokeWidth={1.5} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search pieces"
                className="w-full border border-border bg-card py-2.5 pl-9 pr-3 text-sm focus:border-primary focus:outline-none sm:w-56"
              />
            </div>
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className="border border-border bg-card px-3 py-2.5 text-sm focus:border-primary focus:outline-none"
            >
              {SORTS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>
        </div>

        <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          {loading ? 'Loading pieces…' : `${products.length} ${products.length === 1 ? 'piece' : 'pieces'}`}
        </p>

        {!loading && products.length === 0 && (
          <div className="mt-12 border border-dashed border-border py-20 text-center">
            <p className="font-heading text-2xl">Nothing here yet</p>
            <p className="mt-2 text-sm text-muted-foreground">
              No pieces match this search. Try another category.
            </p>
          </div>
        )}

        <div className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </>
  );
}