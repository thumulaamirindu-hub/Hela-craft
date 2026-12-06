const STEPS = [
  { key: 'pending_payment', label: 'Order placed' },
  { key: 'receipt_submitted', label: 'Slip sent' },
  { key: 'paid', label: 'Payment confirmed' },
  { key: 'shipped', label: 'Dispatched' },
  { key: 'delivered', label: 'Delivered' },
];

export default function OrderStatusStrip({ status }) {
  if (status === 'cancelled') {
    return (
      <div className="border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive">
        This order was cancelled. Contact us if you think that is a mistake.
      </div>
    );
  }

  const currentIndex = Math.max(0, STEPS.findIndex((step) => step.key === status));

  return (
    <ol className="grid grid-cols-5 gap-1">
      {STEPS.map((step, index) => {
        const done = index <= currentIndex;
        return (
          <li key={step.key}>
            <div className={`h-[3px] w-full ${done ? 'bg-primary' : 'bg-border'}`} />
            <p
              className={`mt-2 font-mono text-[9px] uppercase leading-tight tracking-[0.14em] ${
                done ? 'text-foreground' : 'text-muted-foreground/70'
              }`}
            >
              {step.label}
            </p>
          </li>
        );
      })}
    </ol>
  );
}