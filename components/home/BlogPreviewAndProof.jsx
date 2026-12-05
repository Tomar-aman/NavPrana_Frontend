import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Clock, ShieldCheck, FlaskConical, MapPin } from "lucide-react";

/*
 * =============================================================================
 * IMPORTANT — replace FSSAI_LICENCE below with your real licence number before
 * this ships. It is not in the codebase anywhere, so it is left blank on
 * purpose: the block simply hides that row when the value is empty rather than
 * displaying an invented number. A fake licence number on a food site is a
 * regulatory problem, not a cosmetic one.
 *
 * Same for LAB_REPORT_HREF — point it at a real report (a PDF in /public, or a
 * page) or leave it empty and the row will say "on request" instead of linking.
 * =============================================================================
 */
const FSSAI_LICENCE = "";
const LAB_REPORT_HREF = "";

/**
 * Server component — three latest posts plus a proof block.
 *
 * This replaces the slot the hardcoded <Testimonials /> component used to
 * occupy. That component shipped six invented customers with invented quotes,
 * including a fabricated doctor endorsement making a digestive-health claim.
 * Fake testimonials breach the Consumer Protection Act 2019 and CCPA
 * misleading-advertisement guidelines, so it stays out. When you have real
 * reviews, they belong here — sourced from the API, not typed into a file.
 */
export default function BlogPreviewAndProof({ blogs = [] }) {
  const posts = blogs.slice(0, 3);

  const proof = [
    {
      icon: ShieldCheck,
      title: "FSSAI certified",
      body: FSSAI_LICENCE
        ? `Licence ${FSSAI_LICENCE}. Every batch is produced under it.`
        : "Every batch is produced under our FSSAI licence.",
    },
    {
      icon: FlaskConical,
      title: "Lab tested per batch",
      body: LAB_REPORT_HREF
        ? "Purity and adulteration testing on every batch."
        : "Purity and adulteration testing on every batch — reports on request.",
      href: LAB_REPORT_HREF || null,
      hrefLabel: "See a report",
    },
    {
      icon: MapPin,
      title: "Made in Morena, MP",
      body: "L-232, Old H.B Colony, Morena, Madhya Pradesh 476001. Not a white-label brand.",
      href: "/about",
      hrefLabel: "About us",
    },
  ];

  return (
    <>
      {/* ---------- Proof ---------- */}
      <section
        aria-labelledby="proof-heading"
        className="np-surface-dark np-on-dark np-grain py-16 md:py-24 px-4 sm:px-6 lg:px-10 overflow-hidden"
      >
        <div className="relative container mx-auto max-w-6xl">
          <div className="np-reveal text-center mb-12 md:mb-14">
            <div className="np-eyebrow">Our promise</div>
            <h2
              id="proof-heading"
              className="np-display text-3xl sm:text-4xl md:text-5xl"
            >
              What we can <em>actually prove</em>
            </h2>
          </div>
          <div className="grid sm:grid-cols-3 sm:divide-x divide-[#e2c47a]/20 border-y border-[#e2c47a]/20">
            {proof.map((item) => (
              <div
                key={item.title}
                className="np-reveal group px-6 md:px-10 py-10 md:py-12 flex flex-col items-center text-center border-b border-[#e2c47a]/15 last:border-b-0 sm:border-b-0"
              >
                <div className="np-medallion np-medallion--dark w-14 h-14 mb-5 transition-transform duration-500 group-hover:scale-110">
                  <item.icon size={22} strokeWidth={1.5} />
                </div>
                <h3 className="np-display text-xl md:text-2xl mb-3">
                  {item.title}
                </h3>
                <p className="text-sm text-[#e9e1cc]/70 leading-relaxed max-w-xs">
                  {item.body}
                </p>
                {item.href && (
                  <Link
                    href={item.href}
                    className="np-link inline-flex mt-auto pt-6"
                  >
                    {item.hrefLabel}
                    <ArrowRight size={12} />
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Blog ---------- */}
      {posts.length > 0 && (
        <section
          aria-labelledby="reading-heading"
          className="np-surface np-grain py-16 md:py-24 px-4 sm:px-6 lg:px-10"
        >
          <div className="container mx-auto max-w-7xl">
            <div className="np-reveal flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12 md:mb-14">
              <div>
                <div className="np-eyebrow np-eyebrow--left">From the journal</div>
                <h2
                  id="reading-heading"
                  className="np-display text-3xl sm:text-4xl md:text-5xl"
                >
                  Straight answers about <span className="text-gradient">ghee</span>
                </h2>
              </div>
              <Link
                href="/blog"
                className="hidden sm:inline-flex np-link shrink-0 mb-3"
              >
                All articles
                <ArrowRight size={14} />
              </Link>
            </div>

            <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
              {posts.map((post) => (
                <li
                  key={post.id ?? post.slug}
                  className="np-reveal group relative flex flex-col"
                >
                  {post.thumbnail && (
                    <div className="relative w-full aspect-[4/3] rounded-[1.5rem] overflow-hidden bg-[#f3ecdd] ring-1 ring-[#b8913a]/20 shadow-[0_30px_60px_-36px_rgba(60,45,20,0.55)] mb-6">
                      <Image
                        src={post.thumbnail}
                        alt={post.title}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#12201a]/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                    </div>
                  )}
                  <div className="flex flex-col flex-1">
                    <div className="flex items-center gap-3 mb-3 text-[10px] uppercase tracking-[0.2em] text-[#8a6820] font-semibold">
                      {post.category?.name && (
                        <span>{post.category.name}</span>
                      )}
                      {post.category?.name && post.read_time && (
                        <span className="w-6 h-px bg-[#b8913a]/50" aria-hidden="true" />
                      )}
                      {post.read_time && (
                        <span className="flex items-center gap-1.5 text-[#5f6b5c]">
                          <Clock size={11} />
                          {post.read_time}
                        </span>
                      )}
                    </div>
                    <h3 className="np-display text-xl md:text-2xl leading-snug mb-3">
                      <Link
                        href={`/blog/${post.slug}`}
                        className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat group-hover:bg-[length:100%_1px] transition-[background-size] duration-700 before:absolute before:inset-0 before:content-['']"
                      >
                        {post.title}
                      </Link>
                    </h3>
                    {post.excerpt && (
                      <p className="text-[15px] text-[#5f6b5c] leading-relaxed line-clamp-3">
                        {post.excerpt}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>

            <div className="text-center mt-12 sm:hidden">
              <Link
                href="/blog"
                className="np-link inline-flex"
              >
                All articles
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
