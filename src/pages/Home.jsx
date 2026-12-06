import { useEffect, useState } from 'react';
import { db as base44 } from '@/api/localClient';
import Hero from '@/components/home/Hero';
import StatsStrip from '@/components/home/StatsStrip';
import CategoryStrip from '@/components/home/CategoryStrip';
import FeaturedGrid from '@/components/home/FeaturedGrid';
import StorySplit from '@/components/home/StorySplit';
import TrustPoints from '@/components/home/TrustPoints';
import ArtisanCta from '@/components/home/ArtisanCta';
import { unwrap } from '@/lib/data';
import {
  IMAGES,
  seedArtisans,
  seedArtisansExtra,
  seedCategories,
  seedProducts,
} from '@/data/seed';

export default function Home() {
  const [catalog, setCatalog] = useState({ products: [], categories: [], artisans: [] });

  useEffect(() => {
    Promise.all([
      base44.entities.Product.filter({ status: 'active' }, { sort: '-created_date', limit: 100 }),
      base44.entities.Category.list({ sort: 'sort_order', limit: 50 }),
      base44.entities.Artisan.filter({ status: 'active' }, { limit: 60 }),
    ])
      .then(([productResult, categoryResult, artisanResult]) => {
        setCatalog({
          products: unwrap(productResult),
          categories: unwrap(categoryResult),
          artisans: unwrap(artisanResult),
        });
      })
      .catch(() => setCatalog({ products: [], categories: [], artisans: [] }));
  }, []);

  const products = catalog.products.length ? catalog.products : seedProducts;
  const categories = catalog.categories.length ? catalog.categories : seedCategories;
  const artisans = catalog.artisans.length
    ? catalog.artisans
    : [...seedArtisans, ...seedArtisansExtra];

  const featured = products.filter((product) => product.featured).slice(0, 8);
  const shown = featured.length ? featured : products.slice(0, 8);

  return (
    <>
      <Hero image={IMAGES.hero} artisanImage={artisans[0]?.photo || IMAGES.workshop} />
      <StatsStrip
        artisanCount={artisans.length}
        productCount={products.length}
        categoryCount={categories.length}
      />
      <CategoryStrip categories={categories} />
      <FeaturedGrid products={shown} />
      <StorySplit image={IMAGES.workshop} featuredArtisan={artisans[0]} />
      <TrustPoints />
      <ArtisanCta />
    </>
  );
}