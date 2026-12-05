import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BILONA_ICONS } from "./BilonaIcons";

/**
 * Server component — the five bilona steps, on the homepage.
 *
 * This is the price answer. A visitor sees ₹799 for 500 ml next to ₹300 shelf
 * ghee and leaves, because nothing on the homepage explained that bilona means
 * ~30 litres of milk per litre of ghee and roughly four times the work. The
 * facts here are the same ones already published on /a2-desi-cow-ghee.
 */

const STEPS = [
  {
    n: "01",
    title: "Milked twice a day",
    body: "From indigenous cows and native breed buffaloes on open grazing, not stall-fed on concentrate. Milk reaches our unit in Morena within hours.",
  },
  {
    n: "02",
    title: "Cultured overnight",
    body: "The whole milk — not separated cream — is set into curd the same evening with a live starter. Curd from day-old milk never churns the same way.",
  },
  {
    n: "03",
    title: "Churned by hand",
    body: "Next morning the curd is churned until the butter separates and rises. This is the bilona step, and it is the one every industrial process skips.",
  },
  {
    n: "04",
    title: "Simmered slowly",
    body: "Only that butter goes into the pan, over a low flame, until the water cooks off and the milk solids settle golden at the bottom.",
  },
  {
    n: "05",
    title: "Tested and filled",
    body: "Each batch is filtered, lab tested, and filled into glass. Nothing added at any stage — no palm oil, no vanaspati, no colour, no preservative.",
  },
];

const FACTS = [
  { figure: "~30 L", label: "milk per litre of ghee" },
  { figure: "4×", label: "the time of centrifuge ghee" },
  { figure: "1", label: "ingredient, and nothing else" },
];

export default function BilonaProcess() {
  return (
    <section
      id="how-its-made"
      aria-labelledby="bilona-heading"
      className="np-surface-dark np-on-dark np-grain py-16 md:py-24 px-4 sm:px-6 lg:px-10 overflow-hidden"
    >
      {/* soft golden halo behind the headline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[500px] rounded-full bg-[#e2c47a]/10 blur-3xl"
      />
      <div className="relative container mx-auto max-w-6xl">
        <div className="np-reveal text-center mb-12 md:mb-16">
          <div className="np-eyebrow">The bilona method</div>
          <h2
            id="bilona-heading"
            className="np-display text-3xl sm:text-4xl md:text-5xl mb-4 md:mb-5"
          >
            Why it costs <em>what it costs</em>
          </h2>
          <p className="np-lead max-w-2xl mx-auto">
            Most ghee is made by spinning cream out of milk in a centrifuge — fast
            and cheap. Bilona takes the long road, and there is no shortcut in it.
          </p>
        </div>

        {/* The three numbers that explain the price */}
        <div className="np-reveal grid grid-cols-3 border-y border-[#e2c47a]/20 divide-x divide-[#e2c47a]/20 mb-14 md:mb-20">
          {FACTS.map((f) => (
            <div key={f.label} className="py-7 md:py-10 px-2 text-center">
              <div className="np-numeral text-3xl sm:text-5xl md:text-6xl mb-2.5 tabular-nums">
                {f.figure}
              </div>
              <div className="text-[10px] md:text-xs uppercase tracking-[0.18em] text-[#e9e1cc]/70 leading-snug max-w-[14rem] mx-auto">
                {f.label}
              </div>
            </div>
          ))}
        </div>

        {/* Ordered list — the sequence is real information, not decoration */}
        <ol className="relative">
          {STEPS.map((step, i) => {
            const Icon = BILONA_ICONS[i];
            return (
              <li
                key={step.n}
                className="np-reveal group grid grid-cols-[auto_1fr] md:grid-cols-12 gap-x-5 md:gap-x-10 gap-y-3 items-start py-7 md:py-9 border-b border-[#e2c47a]/15 first:border-t"
              >
                <span className="np-numeral md:col-span-2 text-3xl sm:text-4xl md:text-5xl tabular-nums transition-transform duration-500 group-hover:-translate-y-1">
                  {step.n}
                </span>
                <div className="md:col-span-4 flex items-center gap-4 self-center">
                  <div className="np-medallion np-medallion--dark w-12 h-12 md:w-14 md:h-14 transition-transform duration-500 group-hover:scale-110">
                    <Icon className="w-6 h-6 md:w-7 md:h-7" />
                  </div>
                  <h3 className="np-display text-xl md:text-2xl">
                    {step.title}
                  </h3>
                </div>
                <p className="col-span-2 md:col-span-6 text-[15px] md:text-base text-[#e9e1cc]/70 leading-relaxed md:self-center">
                  {step.body}
                </p>
              </li>
            );
          })}
        </ol>

        <div className="np-reveal text-center mt-14 md:mt-20">
          <Link href="/products" className="np-btn-gold">
            Shop the ghee
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}
