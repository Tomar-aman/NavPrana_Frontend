import Link from "next/link";

/**
 * The opening band of every page other than the homepage.
 *
 * Its background runs up under the fixed header, so a page that starts with
 * <PageHero> needs no mt-20 / pt-* of its own. It renders the page's only <h1>:
 * pass the existing heading text as `title`, and wrap the word to set in gold
 * in <em> — `<>Purity from the heart of <em>Chambal</em></>`.
 *
 *   tone   "dark"  forest green with gold glow — brand and content pages
 *          "light" warm cream — shop, account, policy and checkout pages
 *   size   "md" full hero · "sm" compact, for utility pages (cart, orders…)
 *   align  "center" | "left"
 *
 * Children render under the lead: chips, buttons, a search box.
 */
export default function PageHero({
  eyebrow,
  title,
  lead,
  tone = "light",
  size = "md",
  align = "center",
  breadcrumbs,
  children,
  className = "",
}) {
  const dark = tone === "dark";
  const centered = align === "center";
  const compact = size === "sm";

  return (
    <section
      className={`relative overflow-hidden np-grain ${
        dark ? "np-surface-dark np-on-dark" : "np-surface-alt"
      } ${compact ? "pt-32 pb-10 md:pt-40 md:pb-14" : "pt-36 pb-14 md:pt-44 md:pb-20"} px-4 sm:px-6 ${className}`}
    >
      {/* soft golden halo behind the headline */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -top-48 left-1/2 -translate-x-1/2 w-[900px] h-[520px] rounded-full blur-3xl ${
          dark ? "bg-[#e2c47a]/12" : "bg-[#e2c47a]/25"
        }`}
      />

      <div
        className={`relative container mx-auto max-w-4xl ${
          centered ? "text-center" : "text-left"
        }`}
      >
        {breadcrumbs?.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol
              className={`flex flex-wrap items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] ${
                centered ? "justify-center" : ""
              } ${dark ? "text-[#e9e1cc]/55" : "text-[#8a7a55]"}`}
            >
              {breadcrumbs.map((crumb, i) => {
                const last = i === breadcrumbs.length - 1;
                return (
                  <li key={`${crumb.label}-${i}`} className="flex items-center gap-2">
                    {crumb.href && !last ? (
                      <Link
                        href={crumb.href}
                        className={`transition-colors ${
                          dark ? "hover:text-[#e2c47a]" : "hover:text-[#1b261b]"
                        }`}
                      >
                        {crumb.label}
                      </Link>
                    ) : (
                      <span
                        aria-current={last ? "page" : undefined}
                        className={dark ? "text-[#e2c47a]" : "text-[#8a6820]"}
                      >
                        {crumb.label}
                      </span>
                    )}
                    {!last && (
                      <span aria-hidden="true" className="text-[#b8913a]">
                        ✦
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
          </nav>
        )}

        {eyebrow && (
          <div className={`np-eyebrow ${centered ? "" : "np-eyebrow--left"}`}>
            {eyebrow}
          </div>
        )}

        <h1
          className={`np-display ${
            compact
              ? "text-3xl sm:text-4xl md:text-5xl"
              : "text-4xl sm:text-5xl md:text-6xl"
          }`}
        >
          {title}
        </h1>

        <div
          aria-hidden="true"
          className={`np-ornament my-6 md:my-7 ${centered ? "" : "justify-start"}`}
        >
          ✦
        </div>

        {lead && (
          <p className={`np-lead max-w-2xl ${centered ? "mx-auto" : ""}`}>
            {lead}
          </p>
        )}

        {children && <div className="mt-8">{children}</div>}
      </div>

      {/* gold hairline where the hero meets the page */}
      <div aria-hidden="true" className="np-rule absolute inset-x-0 bottom-0" />
    </section>
  );
}
