/**
 * Server component — a slow gold marquee under the hero banner.
 * Purely decorative: every phrase restates something already said on the
 * page, so the moving copy is hidden from screen readers and one static
 * sentence is read instead.
 */

const ITEMS = [
  "Hand-churned Bilona",
  "A2 Desi Cow & Buffalo",
  "Chambal Valley, Morena",
  "Grass-fed, Open Grazing",
  "FSSAI Certified",
  "Lab Tested Every Batch",
  "One Ingredient",
];

function Row() {
  return (
    <div className="flex items-center shrink-0">
      {ITEMS.map((item) => (
        <span key={item} className="flex items-center">
          <span className="px-6 md:px-10 text-xs sm:text-sm font-semibold uppercase tracking-[0.22em] text-[#f3e6c2] whitespace-nowrap">
            {item}
          </span>
          <span className="text-[#c9a148] text-xs">✦</span>
        </span>
      ))}
    </div>
  );
}

export default function LuxuryRibbon() {
  return (
    <div className="np-ribbon relative overflow-hidden bg-[#12201a] border-y border-[#c9a148]/30 py-4 md:py-5 mt-6">
      <p className="sr-only">
        Hand-churned A2 bilona ghee from the Chambal valley, FSSAI certified and
        lab tested every batch.
      </p>
      <div className="np-ribbon-track" aria-hidden="true">
        <Row />
        <Row />
      </div>
      {/* soft fades at the edges */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-16 md:w-40 bg-gradient-to-r from-[#12201a] to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-16 md:w-40 bg-gradient-to-l from-[#12201a] to-transparent" />
    </div>
  );
}
