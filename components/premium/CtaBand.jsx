/**
 * Dark forest-and-gold closing band — the last thing on a content page, before
 * the footer. Buttons go in as children (np-btn-gold for the main action,
 * np-btn-outline for the second).
 */
export default function CtaBand({
  eyebrow,
  title,
  lead,
  as: Tag = "h2",
  children,
  className = "",
}) {
  return (
    <section
      className={`np-surface-dark np-on-dark np-grain relative overflow-hidden rounded-[2rem] px-6 py-14 md:px-12 md:py-20 text-center ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[700px] h-[380px] rounded-full bg-[#e2c47a]/12 blur-3xl"
      />
      <div className="relative max-w-2xl mx-auto">
        {eyebrow && <div className="np-eyebrow">{eyebrow}</div>}
        <Tag className="np-display text-3xl sm:text-4xl md:text-5xl">{title}</Tag>
        {lead && <p className="np-lead mt-5">{lead}</p>}
        {children && (
          <div className="mt-9 flex flex-col sm:flex-row gap-3 justify-center items-center">
            {children}
          </div>
        )}
      </div>
    </section>
  );
}
