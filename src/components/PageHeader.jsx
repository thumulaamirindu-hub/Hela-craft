export default function PageHeader({ eyebrow, title, description, children }) {
  return (
    <section className="border-b border-border">
      <div className="container-page py-12 md:py-16">
        {eyebrow && <p className="label-mono">{eyebrow}</p>}
        <h1 className="mt-4 max-w-3xl font-heading text-4xl font-light leading-[1.02] tracking-[-0.01em] md:text-6xl">
          {title}
        </h1>
        {description && (
          <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-muted-foreground">{description}</p>
        )}
        {children}
      </div>
    </section>
  );
}