import { Link } from 'react-router-dom';
import { Image } from '@/components/ui/image';
import PageHeader from '@/components/PageHeader';
import { IMAGES } from '@/data/seed';

const steps = [
  {
    number: '01',
    title: 'Choose the piece',
    body: 'Every listing names the artisan, the region and the materials. What you see is the piece you receive — we photograph the actual object.',
  },
  {
    number: '02',
    title: 'Place the order',
    body: 'No account needed. Give us the delivery details and we reserve the piece for you.',
  },
  {
    number: '03',
    title: 'Transfer the payment',
    body: 'Your confirmation page shows our bank details. Transfer the total and upload the slip, or send it to us on WhatsApp.',
  },
  {
    number: '04',
    title: 'We confirm and dispatch',
    body: 'Once the transfer clears we pack in recycled materials and courier island-wide, usually within two working days.',
  },
];

export default function Story() {
  return (
    <>
      <PageHeader
        eyebrow="Our story"
        title={<>Crafted by Sri Lanka. Delivered to you.</>}
        description="HELA exists for one reason: the people who make things by hand here deserve a fair price and a proper audience. Everything else follows from that."
      />

      <section className="container-page grid gap-10 py-14 md:grid-cols-2 md:items-center md:gap-16 md:py-20">
        <div>
          <p className="label-mono">Why we started</p>
          <h2 className="mt-4 font-heading text-3xl font-light leading-[1.05] md:text-5xl">
            The craft is extraordinary. The route to market usually isn&rsquo;t.
          </h2>
          <div className="mt-6 space-y-4 text-[17px] leading-relaxed text-muted-foreground">
            <p>
              A carver in Ambalangoda can spend eleven days on a single mask and still sell it to a
              roadside stall for a fraction of what it is worth. Tourists buy souvenirs; the
              workshop survives on volume, not craft.
            </p>
            <p>
              HELA photographs the work properly, tells the story of the maker, prices it honestly
              and delivers it anywhere on the island. Roughly 92% of the sale price goes back to the
              artisan — there is no importer, no warehouse, no middleman.
            </p>
            <p>
              We keep the catalogue small on purpose. If we cannot visit the workshop, we do not
              list the work.
            </p>
          </div>
        </div>
        <Image src={IMAGES.workshop} alt="An artisan carving in the workshop" className="aspect-[4/5] w-full" />
      </section>

      <section className="border-y border-border bg-secondary/30">
        <div className="container-page py-14 md:py-20">
          <p className="label-mono">How ordering works</p>
          <h2 className="mt-3 font-heading text-4xl font-light md:text-5xl">From workshop to doorstep</h2>

          <div className="mt-10 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step) => (
              <div key={step.number} className="border-t border-border pt-5">
                <p className="font-mono text-[10px] tracking-[0.24em] text-primary">{step.number}</p>
                <h3 className="mt-3 font-heading text-2xl leading-snug">{step.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-14 md:py-20">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <p className="label-mono">Delivery</p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              We courier to all 25 districts. Colombo and suburbs usually arrive in 2–3 working days,
              the rest of the island in 3–5. Delivery is charged at a flat rate and shown at checkout.
            </p>
          </div>
          <div>
            <p className="label-mono">Payment</p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Bank transfer, in Sri Lankan rupees. Your order is marked paid only after we verify the
              transfer — you will see the status change when you track the order.
            </p>
          </div>
          <div>
            <p className="label-mono">If something is wrong</p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Message us within 7 days of delivery with photographs. Handmade pieces vary slightly —
              that is the point — but a damaged piece is our problem, not yours.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-accent text-accent-foreground">
        <div className="container-page grid gap-6 py-14 md:grid-cols-12 md:items-center">
          <div className="md:col-span-8">
            <h2 className="font-heading text-3xl font-light md:text-4xl">Are you an artisan?</h2>
            <p className="mt-3 max-w-lg text-sm text-accent-foreground/80">
              We visit every workshop before we list it. Tell us what you make and where you work.
            </p>
          </div>
          <div className="md:col-span-4 md:justify-self-end">
            <Link
              to="/contact?topic=artisan"
              className="inline-flex items-center gap-2 bg-background px-7 py-4 text-[11px] font-medium uppercase tracking-[0.18em] text-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              Apply to join HELA →
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}