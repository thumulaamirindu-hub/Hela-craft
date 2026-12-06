export default function StatCard({ label, value, hint, tone = 'default' }) {
  const toneClass = tone === 'alert' ? 'text-primary' : 'text-foreground';
  return (
    <div className="border border-border bg-card p-5">
      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{label}</p>
      <p className={`mt-3 font-heading text-3xl font-light ${toneClass}`}>{value}</p>
      {hint && <p className="mt-1.5 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}