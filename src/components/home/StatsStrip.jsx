export default function StatsStrip({ artisanCount, productCount, categoryCount }) {
  const stats = [
    { value: artisanCount, label: 'Artisans on HELA' },
    { value: productCount, label: 'Handmade pieces' },
    { value: categoryCount, label: 'Craft traditions' },
    { value: '25', label: 'Districts delivered to' },
  ];

  return (
    <section className="border-b border-border bg-secondary/40">
      <div className="container-page grid grid-cols-2 divide-border sm:grid-cols-4 sm:divide-x">
        {stats.map((stat) => (
          <div key={stat.label} className="border-b border-border px-1 py-8 sm:border-b-0 sm:px-6 sm:first:pl-0">
            <p className="font-heading text-4xl font-light">{stat.value}<span className="text-primary">+</span></p>
            <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}