/**
 * Server component — renders in the initial HTML and adds nothing to the client
 * bundle. /products previously carried ~60 words of unique copy, which is far
 * too thin to compete on commercial ghee queries.
 */

import { Scale } from "lucide-react";
import SectionHeading from "../../../components/premium/SectionHeading";

const comparison = [
  {
    label: "Texture & colour",
    cow: "Golden, softer, grainier when set",
    buffalo: "Pale ivory, denser, firmer at room temperature",
  },
  {
    label: "Digestibility",
    cow: "Lighter — suits daily cooking and small children",
    buffalo: "Heavier — more sustaining, better for cold months",
  },
  {
    label: "Fat content",
    cow: "Slightly lower, higher in carotene",
    buffalo: "Higher, richer in calcium and phosphorus",
  },
  {
    label: "Best for",
    cow: "Dal, roti, khichdi, rice, ayurvedic use",
    buffalo: "Sweets, halwa, deep frying, laddoo, paratha",
  },
  {
    label: "Ayurvedic note",
    cow: "Considered sattvik and cooling; used in rasayana",
    buffalo: "Valued for strength (bala) and deeper sleep",
  },
];

const faqs = [
  {
    q: "What does A2 actually mean?",
    a: "A2 refers to the type of beta-casein protein in the milk. Indigenous Indian cow breeds and native buffaloes produce predominantly A2 beta-casein, while many high-yield crossbred cattle produce A1. A lot of people who find regular dairy heavy report that A2 sits easier — which is why we source only from native breeds.",
  },
  {
    q: "How long does an order take to arrive?",
    a: "Orders are packed within one to two working days and usually reach metro addresses in three to four days, and the rest of India in five to seven. You get a tracking link by email and SMS the moment the parcel leaves Morena.",
  },
  {
    q: "Which size should I buy first?",
    a: "If you are new to bilona ghee, start with 500 ml. An average family of four using ghee for daily tempering and rotis goes through 500 ml in about six to eight weeks. If you already cook with ghee regularly or bake sweets, the 1 litre jar works out cheaper per 100 ml.",
  },
  {
    q: "Will the glass jar survive shipping?",
    a: "Each jar is sealed, wrapped, and boxed with cushioning before it ships. Breakages are rare, but if a jar arrives damaged send us a photo within 48 hours and we replace it — you do not need to return the broken one.",
  },
  {
    q: "How should I store it, and how long does it keep?",
    a: "Ghee needs no refrigeration. Keep the jar tightly closed, away from direct sunlight, and always use a dry spoon — water is the only thing that will spoil it. Unopened, it keeps for 12 months; once opened, use within 6 months for the best aroma.",
  },
  {
    q: "Does ghee melt in transit during summer?",
    a: "It may soften or melt fully in transit, and that is harmless — ghee is shelf stable and does not spoil from melting. Leave the jar undisturbed for a few hours after it arrives and it sets again. The grain may look different from a jar that never melted; the ghee is unchanged.",
  },
];

export default function BuyingGuide() {
  // FAQPage structured data — makes these questions eligible for rich results
  // and gives AI answer engines something concrete to quote.
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <section className="np-surface py-16 md:py-24 px-4 sm:px-6">
        <div className="container mx-auto max-w-4xl">
          <SectionHeading
            eyebrow="Buying Guide"
            title={
              <>
                How to choose your <em>bilona ghee</em>
              </>
            }
          />
          <div className="np-prose max-w-3xl mx-auto">
            <p>
              Every jar on this page is made the same way — cultured overnight,
              hand-churned, then slow-simmered in small batches at our unit in
              Morena, Madhya Pradesh. The only two decisions you need to make are
              which milk and which size.
            </p>
            <p className="mb-0">
              We work with farmers along the Chambal river who keep indigenous cow
              breeds and native breed buffaloes on open grazing. Milk is collected
              twice daily and cultured the same evening, because curd made from
              milk more than a few hours old never churns the same way. Nothing is
              added at any stage — no palm oil, no vanaspati, no colour, no
              preservative, no synthetic flavour. Each batch is FSSAI certified and
              lab tested before it is filled.
            </p>
          </div>

          {/* Cow vs buffalo */}
          <div className="mt-14 md:mt-20">
            <div className="np-eyebrow np-eyebrow--left">Cow or Buffalo</div>
            <h3 className="np-display text-2xl md:text-3xl mb-3">
              A2 desi cow ghee or <em>A2 buffalo ghee?</em>
            </h3>
            <p className="text-[15px] md:text-base text-[#526050] leading-relaxed mb-7 max-w-3xl">
              Neither is better in general — they behave differently, and plenty of
              households keep both. The short version: cow ghee is the lighter,
              everyday one; buffalo ghee is the richer, heavier one.
            </p>

            <div className="overflow-x-auto rounded-[1.1rem] shadow-[0_24px_50px_-34px_rgba(60,45,20,0.45)]">
              <table className="np-table min-w-[34rem]">
                <caption className="sr-only">
                  A2 desi cow ghee compared with A2 buffalo bilona ghee
                </caption>
                <thead>
                  <tr>
                    <th scope="col" className="w-40">
                      &nbsp;
                    </th>
                    <th scope="col">
                      A2 Desi Cow Ghee
                    </th>
                    <th scope="col">
                      A2 Buffalo Ghee
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {comparison.map((row) => (
                    <tr key={row.label}>
                      <th
                        scope="row"
                        className="align-top bg-[#f3e6c2]/40 text-[#6b5a35] border-t border-[#b8913a]/15"
                      >
                        {row.label}
                      </th>
                      <td>
                        {row.cow}
                      </td>
                      <td>
                        {row.buffalo}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Sizing */}
          <div className="mt-14 md:mt-20 np-panel p-7 md:p-10 flex flex-col sm:flex-row gap-5 sm:gap-7 items-start">
            <div className="np-medallion w-14 h-14">
              <Scale className="h-5 w-5" strokeWidth={1.6} />
            </div>
            <div>
              <div className="np-eyebrow np-eyebrow--left">Choosing a size</div>
              <h3 className="np-display text-2xl md:text-3xl mb-3">
                500 ml or <em>1 litre?</em>
              </h3>
              <p className="text-[15px] md:text-base text-[#526050] leading-relaxed">
                A 500 ml jar is the right first purchase — enough to cook with for
                six to eight weeks in a family of four, and small enough to finish
                while the aroma is at its best. The 1 litre jar costs less per 100 ml
                and makes sense once you know which milk you prefer, or if you cook
                sweets and fry regularly. Both sizes come from the same batch; only
                the fill differs.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="np-surface-alt np-grain py-16 md:py-24 px-4 sm:px-6">
        <div className="container mx-auto max-w-5xl">
          <SectionHeading
            as="h3"
            eyebrow="Good to Know"
            title={
              <>
                Questions people ask <em>before ordering</em>
              </>
            }
          />
          <div className="grid md:grid-cols-2 gap-5 md:gap-6">
            {faqs.map((f) => (
              <div
                key={f.q}
                className="np-card p-6 md:p-8"
              >
                <div aria-hidden="true" className="mb-4 h-px w-10 bg-[#b8913a]/60" />
                <h4 className="text-base md:text-[17px] font-semibold tracking-tight text-[#1b261b] mb-2.5">{f.q}</h4>
                <p className="text-sm md:text-[15px] text-[#5f6b5c] leading-relaxed">
                  {f.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
