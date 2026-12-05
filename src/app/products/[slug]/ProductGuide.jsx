import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PRODUCT_GUIDE, fillFaq } from "./productGuide";

/**
 * Cow- or buffalo-specific content for the product page: how it is made,
 * taste, uses, sizing, storage and an FAQ. Rendered open (not in an
 * accordion) so the text is visible on load. The same FAQ is emitted as
 * FAQPage JSON-LD by ./layout.js.
 */
export default function ProductGuide({ milk, freeShippingThreshold }) {
  const guide = PRODUCT_GUIDE[milk];
  if (!guide) return null;

  return (
    <section aria-labelledby="product-guide" className="np-surface py-16 md:py-24 px-4 sm:px-6">
      <div className="container mx-auto max-w-5xl">
        <div className="grid lg:grid-cols-12 gap-6 lg:gap-12 items-start mb-10 md:mb-14">
          <div className="lg:col-span-5">
            <div className="np-eyebrow np-eyebrow--left">Know Your Ghee</div>
            <h2
              id="product-guide"
              className="np-display text-3xl sm:text-4xl"
            >
              {guide.title}
            </h2>
          </div>
          <p className="lg:col-span-7 text-[15px] md:text-base text-[#526050] leading-relaxed lg:border-l lg:border-[#b8913a]/25 lg:pl-10">{guide.intro}</p>
        </div>

        <div className="grid md:grid-cols-2 gap-5 md:gap-6">
          {guide.sections.map((s) => (
            <div key={s.heading} className="np-card p-6 md:p-8">
              <div aria-hidden="true" className="mb-4 h-px w-10 bg-[#b8913a]/60" />
              <h3 className="np-display text-lg md:text-xl mb-2.5">{s.heading}</h3>
              <p className="text-sm md:text-[15px] text-[#5f6b5c] leading-relaxed">{s.body}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap gap-2.5">
          {guide.links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#b8913a]/30 bg-[#fffdf8] text-[13px] font-medium text-[#1b3324] hover:border-[#b8913a] hover:bg-[#f3e6c2]/40 transition"
            >
              {l.label} <ArrowRight size={12} className="shrink-0 text-[#8a6820]" />
            </Link>
          ))}
        </div>

        <div className="mt-16 md:mt-20 text-center mb-8 md:mb-10">
          <div className="np-eyebrow">Good to Know</div>
          <h2 className="np-display text-3xl sm:text-4xl">
            Frequently asked <em>questions</em>
          </h2>
        </div>
        <div className="np-card divide-y divide-[#b8913a]/15 overflow-hidden max-w-4xl mx-auto">
          {guide.faqs.map((f) => (
            <details key={f.q} className="group p-5 md:p-7">
              <summary className="cursor-pointer list-none flex items-start justify-between gap-4 font-semibold text-[#1b261b] [&::-webkit-details-marker]:hidden">
                <h3 className="text-base md:text-[17px] font-semibold tracking-tight pt-1">{f.q}</h3>
                <span className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center ring-1 ring-[#b8913a]/30 text-[#8a6820] text-xl leading-none transition-all duration-300 group-hover:bg-[#f3e6c2]/50 group-open:rotate-45 group-open:bg-[#12201a] group-open:text-[#f0d790]">
                  +
                </span>
              </summary>
              <p className="mt-3 pr-0 sm:pr-12 text-sm md:text-[15px] text-[#5f6b5c] leading-relaxed">{fillFaq(f.a, freeShippingThreshold)}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
