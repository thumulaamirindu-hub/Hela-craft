const points = [
  {
    number: '01',
    title: 'Direct to the maker',
    body: 'No middleman and no bulk importer. Every piece is bought from the artisan who made it.',
  },
  {
    number: '02',
    title: 'One of a kind',
    body: 'Handmade means small differences. What you receive is the piece in the photograph, not a factory copy.',
  },
  {
    number: '03',
    title: 'Island-wide delivery',
    body: 'We pack in recycled materials and courier to all 25 districts. Colombo delivery within 2–3 days.',
  },
  {
    number: '04',
    title: 'Simple bank transfer',
    body: 'Place the order, transfer to our account, and send the slip. We confirm and dispatch the same week.',
  },
];

export default function TrustPoints() {
  return (
    <section className="border-y border-border">
      <div className="container-page py-16 md:py-24">
        <div className="max-w-xl">
          <p className="label-mono">Why HELA</p>
          <h2 className="mt-4 font-heading text-4xl font-light tracking-[-0.01em] md:text-5xl">
            Buying handmade, without the guesswork.
          </h2>
        </div>

        <div className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {points.map((point) => (
            <div key={point.number} className="border-t border-border pt-5">
              <p className="font-mono text-[10px] tracking-[0.24em] text-primary">{point.number}</p>
              <h3 className="mt-3 font-heading text-2xl leading-snug">{point.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{point.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}