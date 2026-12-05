/**
 * Eyebrow + display heading + lead, the way the homepage opens each section.
 * `title` may contain <em> for the gold word. Inside a dark band, put
 * `np-on-dark` on the band and the colours follow.
 */
export default function SectionHeading({
  eyebrow,
  title,
  lead,
  as: Tag = "h2",
  align = "center",
  id,
  className = "",
}) {
  const centered = align === "center";
  return (
    <div className={`${centered ? "text-center" : "text-left"} mb-10 md:mb-14 ${className}`}>
      {eyebrow && (
        <div className={`np-eyebrow ${centered ? "" : "np-eyebrow--left"}`}>
          {eyebrow}
        </div>
      )}
      <Tag id={id} className="np-display text-3xl sm:text-4xl md:text-[2.75rem]">
        {title}
      </Tag>
      {lead && (
        <p className={`np-lead mt-4 max-w-2xl ${centered ? "mx-auto" : ""}`}>
          {lead}
        </p>
      )}
    </div>
  );
}
