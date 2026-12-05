"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Sparkles, X } from "lucide-react";
import { generateSlug } from "@/utils/slug";
import { milkType, featuredImage } from "@/lib/site";

/**
 * Helps a first-time visitor pick between A2 cow and A2 buffalo ghee.
 * At rest each card shows the jar with a name-and-price plate beneath it.
 * Hover, keyboard focus or a tap (touch screens) slides a details panel up
 * over the jar — tag, blurb, "Pick this if" and the size links — while the
 * plate stays put. Nothing shifts layout, and the details stay in the DOM. The details
 * stay in the DOM throughout, so crawlers and screen readers still get them.
 */

const COPY = {
  cow: {
    label: "A2 Desi Cow Ghee",
    tag: "The everyday one",
    blurb:
      "Lighter, deep golden, easier to digest. The jar that sits by the stove and goes into everything.",
    picks: [
      "Daily cooking — dal, roti, khichdi, rice",
      "Lighter on the stomach; suits small children",
      "Ayurvedic and ritual use",
      "If you are buying ghee for the first time",
    ],
    href: "/a2-desi-cow-ghee",
    hrefLabel: "Read about A2 desi cow ghee",
  },
  buffalo: {
    label: "A2 Buffalo Ghee",
    tag: "The richer one",
    blurb:
      "Denser, pale ivory, higher in fat and minerals. More sustaining, and holds up to heavy cooking.",
    picks: [
      "Sweets, halwa, laddoo, deep frying",
      "Higher in calcium and phosphorus",
      "Cold months and physically active days",
      "If you already cook with ghee regularly",
    ],
    href: "/products",
    hrefLabel: "See buffalo ghee sizes",
  },
};

function priceRange(items) {
  const prices = items
    .map((p) => Number(p.price))
    .filter((n) => Number.isFinite(n) && n > 0);
  if (!prices.length) return null;
  const lo = Math.min(...prices);
  const hi = Math.max(...prices);
  return lo === hi ? `₹${lo}` : `₹${lo} – ₹${hi}`;
}

function jarFrontImage(items) {
  for (const item of items) {
    const front = item?.images?.find(
      (img) => img.is_feature || /front/i.test(img.image || "")
    );
    if (front?.image) return front.image;
  }
  return featuredImage(items[0]);
}

// Height of the name/price plate along the bottom of each card.
const PLATE = "h-[92px] sm:h-[100px]";
const ABOVE_PLATE = "bottom-[92px] sm:bottom-[100px]";

function Column({ kind, items }) {
  // Touch screens have no hover, so a tap opens the details instead.
  const [open, setOpen] = useState(false);
  const copy = COPY[kind];
  const image = jarFrontImage(items);
  const range = priceRange(items);
  const dark = kind === "buffalo";

  // Shown on hover, keyboard focus inside the card, or after a tap.
  const shown = open
    ? "opacity-100 translate-y-0"
    : "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100";
  // Children of the panel rise in one after another.
  const rise = (i) => ({
    className: `transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
      open
        ? "opacity-100 translate-y-0"
        : "opacity-0 translate-y-3 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0"
    }`,
    style: { transitionDelay: `${120 + i * 55}ms` },
  });

  return (
    <div className="group relative isolate overflow-hidden rounded-3xl h-[520px] lg:h-[500px] ring-1 ring-[#b8913a]/25 shadow-[0_32px_68px_-36px_rgba(60,45,20,0.45)] transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_40px_80px_-36px_rgba(60,45,20,0.55)]">
      {/* The jar. Product photos sit on white, so the image multiplies into
          the warm backdrop instead of showing a box. */}
      <div
        className={`absolute inset-x-0 top-0 ${ABOVE_PLATE} ${
          dark
            ? "bg-[radial-gradient(120%_90%_at_50%_45%,#fbf6ea_0%,#efe4cc_100%)]"
            : "bg-[radial-gradient(120%_90%_at_50%_45%,#fffdf8_0%,#f3ead6_100%)]"
        }`}
      >
        <div
          aria-hidden="true"
          className="absolute left-1/2 bottom-[10%] -translate-x-1/2 w-[50%] h-10 rounded-full bg-[#8a6820]/25 blur-2xl"
        />
        {image && (
          <Image
            src={image}
            alt={`${copy.label} by NavPrana Organics`}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-contain p-10 sm:p-12 mix-blend-multiply transition-transform duration-700 ease-out group-hover:scale-105"
          />
        )}
      </div>

      {/* Tap target for touch screens; hover does the same job on desktop. */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-label={`Show ${copy.label} details`}
        className="absolute inset-0 z-10 cursor-pointer"
      >
        <span className="hidden pointer-coarse:inline-flex absolute top-4 right-4 items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#12201a]/85 text-[#f0d790] text-[10px] font-semibold uppercase tracking-[0.18em] backdrop-blur-md">
          <Sparkles size={11} />
          Tap for details
        </span>
      </button>

      {/* Details panel — slides up over the jar, stops at the plate */}
      <div
        className={`absolute inset-x-0 top-0 ${ABOVE_PLATE} z-20 flex flex-col overflow-y-auto [scrollbar-width:none] backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          dark
            ? "np-on-dark text-[#f7f0de] bg-[radial-gradient(90%_70%_at_50%_0%,rgba(226,196,122,0.16),transparent_70%),linear-gradient(180deg,rgba(22,40,29,0.97)_0%,rgba(14,26,19,0.98)_100%)]"
            : "text-[#1b261b] bg-[radial-gradient(90%_70%_at_50%_0%,rgba(226,196,122,0.22),transparent_70%),linear-gradient(180deg,rgba(255,253,248,0.97)_0%,rgba(247,239,220,0.98)_100%)]"
        } ${shown} ${
          open
            ? "pointer-events-auto"
            : "translate-y-6 pointer-events-none group-hover:translate-y-0 group-hover:pointer-events-auto group-focus-within:translate-y-0 group-focus-within:pointer-events-auto"
        }`}
      >
        {/* inset gold hairline frame */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-3 rounded-[1.1rem] border ${
            dark ? "border-[#e2c47a]/20" : "border-[#b8913a]/25"
          }`}
        />

        <div className="relative my-auto px-7 py-6 sm:px-9">
          <div {...rise(0)}>
            <div className="flex items-center justify-between gap-3 mb-3">
              <span
                className={`inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.24em] ${
                  dark ? "text-[#e2c47a]" : "text-[#8a6820]"
                }`}
              >
                <span className="w-6 h-px bg-current opacity-60" />
                {copy.tag}
              </span>
              {open && (
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label={`Hide ${copy.label} details`}
                  className={`w-9 h-9 shrink-0 rounded-full flex items-center justify-center cursor-pointer transition ${
                    dark
                      ? "ring-1 ring-[#e2c47a]/35 text-[#f0d790] hover:bg-[#e2c47a]/10"
                      : "ring-1 ring-[#b8913a]/30 text-[#8a6820] hover:bg-[#f3e6c2]/50"
                  }`}
                >
                  <X size={15} />
                </button>
              )}
            </div>
            <p
              className={`text-[14px] sm:text-[15px] leading-relaxed mb-4 ${
                dark ? "text-[#e9e1cc]/80" : "text-[#526050]"
              }`}
            >
              {copy.blurb}
            </p>
          </div>

          <p
            {...rise(1)}
            className={`${rise(1).className} text-[10px] font-semibold uppercase tracking-[0.24em] mb-1.5 ${
              dark ? "text-[#e2c47a]" : "text-[#8a6820]"
            }`}
          >
            Pick this if
          </p>
          <ul
            className={`divide-y mb-4 ${
              dark ? "divide-[#e2c47a]/12" : "divide-[#b8913a]/15"
            }`}
          >
            {copy.picks.map((line, i) => {
              const r = rise(2 + i);
              return (
                <li
                  key={line}
                  style={r.style}
                  className={`${r.className} flex items-start gap-3 py-1.5 text-[13px] leading-snug ${
                    dark ? "text-[#efe6d0]/90" : "text-[#3d4a3b]"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`shrink-0 mt-[5px] w-1.5 h-1.5 rotate-45 ${
                      dark ? "bg-[#e2c47a]" : "bg-[#b8913a]"
                    }`}
                  />
                  <span>{line}</span>
                </li>
              );
            })}
          </ul>

          {/* Direct links to the actual SKUs */}
          <div {...rise(6)}>
            <div className="grid grid-cols-2 gap-2.5 mb-3.5">
              {items.map((p) => (
                <Link
                  key={p.id}
                  href={`/products/${generateSlug(p.name)}`}
                  className={`group/sku flex items-center justify-between gap-2 pl-4 pr-2 py-2 rounded-full transition-all duration-300 text-sm font-medium ${
                    dark
                      ? "ring-1 ring-[#e2c47a]/30 text-[#f7f0de] hover:bg-[#e2c47a] hover:text-[#12201a]"
                      : "ring-1 ring-[#b8913a]/30 bg-[#fffdf8]/70 text-[#1b261b] hover:bg-[#1b3324] hover:text-[#fbf5e6]"
                  }`}
                >
                  <span className="uppercase tracking-[0.12em] text-[11px] font-semibold">
                    {p.size || p.name}
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="text-sm font-bold tracking-tight tabular-nums">
                      ₹{Math.round(Number(p.price))}
                    </span>
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center transition-transform duration-300 group-hover/sku:translate-x-0.5 ${
                        dark
                          ? "bg-[#e2c47a]/15 group-hover/sku:bg-[#12201a]/15"
                          : "bg-[#b8913a]/12 group-hover/sku:bg-white/15"
                      }`}
                    >
                      <ArrowRight size={13} />
                    </span>
                  </span>
                </Link>
              ))}
            </div>

            <Link href={copy.href} className="np-link inline-flex">
              {copy.hrefLabel}
              <ArrowRight size={12} />
            </Link>
          </div>
        </div>
      </div>

      {/* Name + price plate — always visible. Clicks fall through to the tap
          target underneath. */}
      <div
        className={`pointer-events-none absolute inset-x-0 bottom-0 z-30 ${PLATE} px-5 sm:px-8 flex items-center justify-between gap-3 sm:gap-4 ${
          dark
            ? "np-on-dark bg-[linear-gradient(180deg,#16281d_0%,#0e1a13_100%)] border-t border-[#e2c47a]/30"
            : "bg-[linear-gradient(180deg,#fffdf8_0%,#f7efdc_100%)] border-t border-[#b8913a]/25"
        }`}
      >
        <span
          aria-hidden="true"
          className="absolute left-5 sm:left-8 top-0 -translate-y-px w-12 h-px bg-gradient-to-r from-[#e2c47a] to-[#b8913a]"
        />
        <div className="min-w-0">
          <p
            className={`text-[10px] font-semibold uppercase tracking-[0.22em] mb-1.5 ${
              dark ? "text-[#e2c47a]/80" : "text-[#8a7a55]"
            }`}
          >
            NavPrana
          </p>
          <h3 className="np-display text-[1.05rem] sm:text-2xl leading-tight">{copy.label}</h3>
        </div>
        {range && (
          <div className="text-right shrink-0">
            <p
              className={`text-[10px] font-semibold uppercase tracking-[0.22em] mb-1.5 ${
                dark ? "text-[#e2c47a]/80" : "text-[#8a7a55]"
              }`}
            >
              Price
            </p>
            <p className="np-numeral text-[1.05rem] sm:text-2xl tabular-nums whitespace-nowrap">{range}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function MilkChooser({ products = [] }) {
  const cow = products.filter((p) => milkType(p) === "cow");
  const buffalo = products.filter((p) => milkType(p) === "buffalo");

  // Nothing to compare if the catalogue only carries one milk.
  if (!cow.length || !buffalo.length) return null;

  return (
    <section
      id="choose"
      aria-labelledby="choose-heading"
      className="np-surface-alt np-grain py-14 md:py-20 px-4 sm:px-6 lg:px-10 overflow-hidden"
    >
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-10 md:mb-12">
          <div className="np-eyebrow">Which one</div>
          <h2
            id="choose-heading"
            className="np-display text-3xl sm:text-4xl md:text-5xl mb-3.5"
          >
            Cow ghee or <span className="text-gradient">buffalo ghee</span>?
          </h2>
          <p className="np-lead max-w-2xl mx-auto">
            Neither is better in general — they behave differently in the pan.
            Hover either card to compare.
          </p>
        </div>

        <div className="relative grid md:grid-cols-2 gap-6 md:gap-8 items-stretch">
          <Column kind="cow" items={cow} />
          <Column kind="buffalo" items={buffalo} />
          {/* "or" seal centred between the two jars */}
          <div
            aria-hidden="true"
            className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-30 w-12 h-12 rounded-full items-center justify-center bg-gradient-to-br from-[#f0d790] via-[#c9a148] to-[#8a6820] shadow-[0_14px_30px_-10px_rgba(138,104,32,0.85)] ring-4 ring-[#f2eadb]"
          >
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#12201a]">
              or
            </span>
          </div>
        </div>

        <p className="text-center text-sm text-[#526050] mt-10">
          Still deciding?{" "}
          <Link
            href="/blog/cow-ghee-vs-buffalo-ghee-which-is-better"
            className="text-[#1b3324] font-semibold underline decoration-[#b8913a]/60 underline-offset-4 hover:decoration-[#b8913a]"
          >
            Read the full comparison
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
