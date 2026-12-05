import Link from "next/link";
import Image from "next/image";
import { Check, Leaf, Award, Truck, ArrowRight } from "lucide-react";
import { SITE_URL, getProducts, milkType, featuredImage } from "@/lib/site";
import { generateSlug } from "@/utils/slug";
import { fetchPricingServer } from "@/lib/pricing";
import PageHero from "../../../components/premium/PageHero";
import SectionHeading from "../../../components/premium/SectionHeading";

/*
 * =============================================================================
 * IMPORTANT — before publishing, replace the two placeholders below with facts
 * you can stand behind. Everything else on this page is drawn from copy already
 * live on the site (indigenous cows, bilona method, Chambal valley, grass-fed,
 * FSSAI certified) and is safe as written.
 *
 *   BREED_LINE  — the specific indigenous breed(s) your farmers keep. Naming
 *                 the breed is one of the strongest trust and relevance signals
 *                 on a page like this, but it must be true, so it is left
 *                 generic here rather than invented.
 *   FARM_LINE   — how many farming families you work with, if you know it.
 *
 * Do not add medical claims. "Supports digestion", "boosts immunity" and the
 * like invite both regulatory trouble (FSSAI, ASCI) and Google's YMYL quality
 * scrutiny. Traditional and culinary framing is fine; therapeutic claims are not.
 * =============================================================================
 */
const BREED_LINE = "indigenous Indian cow breeds";
const FARM_LINE = "smallholder farming families along the Chambal";

const process = [
  {
    step: "Milking",
    body: `Milk is collected twice a day from ${BREED_LINE} kept on open grazing, not stall-fed on concentrate. It reaches our unit in Morena within a few hours.`,
  },
  {
    step: "Culturing",
    body: "The whole milk — not separated cream — is set into curd the same evening with a live starter, and left overnight. Curd made from milk that has sat for a day never churns the same way.",
  },
  {
    step: "Hand-churning",
    body: "The curd is churned by hand the next morning until the butter separates and rises. This is the bilona step that gives the method its name, and it is the step every industrial process skips.",
  },
  {
    step: "Slow simmering",
    body: "Only that butter goes into the pan, over a slow flame, until the water cooks off and the milk solids settle golden at the bottom. Rushing this stage is what makes ghee taste flat.",
  },
  {
    step: "Filling",
    body: "Each batch is filtered, lab tested, and filled into glass. Nothing is added at any stage — no palm oil, no vanaspati, no colour, no preservative, no synthetic flavour.",
  },
];

const faqs = [
  {
    q: "What is A2 desi cow ghee?",
    a: "A2 desi cow ghee is ghee made from the milk of indigenous Indian cow breeds, which produce predominantly A2 beta-casein protein. Many high-yield crossbred cattle produce A1 beta-casein instead. 'Desi' refers to the native breed, and when the ghee is also made by the bilona method it means the milk was cultured into curd and hand-churned rather than centrifuged.",
  },
  {
    q: "Is A2 cow ghee better than buffalo ghee?",
    a: "Neither is better in general — they suit different uses. Cow ghee is lighter, more golden, and easier to digest, which makes it the better everyday choice for dal, roti, khichdi and rice. Buffalo ghee is denser and higher in fat, calcium and phosphorus, which suits sweets, deep frying and colder months. Plenty of households keep both.",
  },
  {
    q: "How is bilona cow ghee different from regular cow ghee?",
    a: "Most cow ghee on shelves is made by spinning cream out of milk in a centrifuge and clarifying it — fast and cheap. Bilona ghee takes the longer route: whole milk is cultured into curd overnight, the curd is hand-churned to lift out the butter, and only that butter is slowly simmered. It needs roughly 30 litres of milk per litre of ghee and about four times as long, which is why it costs more and why the aroma and grain are different.",
  },
  {
    q: "How much A2 cow ghee should I use in a day?",
    a: "For most healthy adults, two to three teaspoons a day across meals is a reasonable amount, and that is roughly what traditional Indian cooking already uses. Ghee is calorie dense, so it is not something to add on top of an existing diet without accounting for it. If you have a specific condition or are managing your weight, ask your doctor or dietitian rather than following a general figure.",
  },
  {
    q: "How can I tell if cow ghee is pure?",
    a: "Two things you can check at home. Melt a spoonful in a pan — pure ghee turns to a clear golden liquid almost instantly and leaves no white residue behind. Or chill a little in a glass jar: pure ghee sets as one uniform layer, while ghee cut with vegetable fat separates into distinct layers with different colours.",
  },
  {
    q: "Does A2 cow ghee need refrigeration?",
    a: "No. Keep the jar closed, out of direct sunlight, and always use a dry spoon — moisture is the only thing that will spoil it. Unopened it keeps for 12 months; once opened, use it within about 6 months while the aroma is at its best.",
  },
  {
    q: "Is cow ghee suitable for people who cannot digest milk?",
    a: "Ghee is almost entirely milk fat — the lactose and most of the milk protein are removed with the solids during simmering, so many people who find milk heavy use ghee without trouble. It is not guaranteed to be lactose free, and anyone with a diagnosed dairy allergy should treat it as a dairy product and check with their doctor.",
  },
  {
    q: "Can I cook on high heat with cow ghee?",
    a: "Yes. Ghee has a smoke point around 250°C because the water and milk solids have already been cooked out, so it stays stable at tempering and frying temperatures where many refined oils start to break down.",
  },
];

const relatedReading = [
  {
    href: "/blog/cow-ghee-vs-buffalo-ghee-which-is-better",
    title: "Cow ghee vs buffalo ghee: which one should you buy?",
  },
  {
    href: "/blog/how-much-ghee-per-day-is-safe",
    title: "How much ghee per day is actually safe?",
  },
  {
    href: "/blog/ghee-vs-butter-vs-oil-which-is-healthier",
    title: "Ghee vs butter vs oil — which is healthier?",
  },
  {
    href: "/blog/ghee-on-empty-stomach-benefits-30-days",
    title: "Ghee on an empty stomach: what 30 days actually does",
  },
];

function cowProducts(products) {
  return products.filter((p) => milkType(p) === "cow");
}

export async function generateMetadata() {
  const [allProducts, pricing] = await Promise.all([getProducts(), fetchPricingServer()]);
  const products = cowProducts(allProducts);
  const prices = products
    .map((p) => Number(p.price))
    .filter((n) => Number.isFinite(n) && n > 0);
  const from = prices.length ? Math.min(...prices) : null;
  const freeAbove = `₹${Math.round(Number(pricing.free_shipping_threshold))}`;

  const title = "Buy A2 Desi Cow Ghee Online — Pure Vedic Bilona";
  const description =
    `Buy 100% pure A2 desi cow ghee online, hand-churned using the traditional Vedic bilona method in the Chambal valley.` +
    (from ? ` 500 ml & 1 litre from ₹${from}.` : "") +
    ` Lab tested, FSSAI certified. Free shipping above ${freeAbove}.`;

  return {
    title,
    description,
    openGraph: { title, description, url: "/a2-desi-cow-ghee", type: "website" },
    twitter: { card: "summary_large_image", title, description },
    alternates: { canonical: "/a2-desi-cow-ghee" },
  };
}

export default async function Page() {
  const [all, pricing] = await Promise.all([getProducts(), fetchPricingServer()]);
  const products = cowProducts(all);

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: "A2 Desi Cow Ghee",
        item: `${SITE_URL}/a2-desi-cow-ghee`,
      },
    ],
  };

  const itemListJsonLd = products.length > 0 && {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Pure A2 Desi Cow Bilona Ghee Collection",
    description:
      "Buy pure A2 desi cow ghee made the traditional bilona way. FSSAI certified, grass-fed.",
    numberOfItems: products.length,
    itemListElement: products.map((product, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Product",
        name: product.name,
        url: `${SITE_URL}/products/${generateSlug(product.name)}`,
        image: featuredImage(product),
        offers: {
          "@type": "Offer",
          price: product.price,
          priceCurrency: "INR",
          availability:
            Number(product.available_quantity ?? product.max_quantity ?? 1) > 0
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
        },
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      {itemListJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
        />
      )}

      <div className="np-page">
        <main>
          {/* Hero — breadcrumb, h1 and trust chips */}
          <PageHero
            tone="dark"
            eyebrow="Bilona Method"
            breadcrumbs={[
              { label: "Home", href: "/" },
              { label: "A2 Desi Cow Ghee" },
            ]}
            title={
              <>
                A2 Desi Cow Ghee, <em>churned by hand</em>
              </>
            }
            lead={
              <>
                Made from the milk of {BREED_LINE} kept on open grazing along the
                Chambal river. Cultured overnight, hand-churned the next morning,
                then slow-simmered in small batches at our unit in Morena, Madhya
                Pradesh. One ingredient, and nothing else.
              </>
            }
          >
            <div className="flex flex-wrap justify-center gap-2">
              {[
                { icon: Leaf, label: "Grass-fed, indigenous breeds" },
                { icon: Award, label: "FSSAI certified" },
                { icon: Truck, label: `Free shipping above ₹${Math.round(pricing.free_shipping_threshold)}` },
              ].map((item) => (
                <span key={item.label} className="np-chip">
                  <item.icon size={13} className="text-[#e2c47a]" />
                  {item.label}
                </span>
              ))}
            </div>
          </PageHero>

          {/* Products — the conversion point, and real crawlable links */}
          {products.length > 0 && (
            <section
              className="np-surface py-16 md:py-24 px-4 sm:px-6"
              aria-labelledby="buy"
            >
              <div className="container mx-auto max-w-4xl">
                <SectionHeading
                  id="buy"
                  eyebrow="Shop the jar"
                  title={
                    <>
                      Buy <em>A2 desi cow ghee</em>
                    </>
                  }
                />
                <div className="grid sm:grid-cols-2 gap-6 md:gap-8">
                  {products.map((product) => {
                    const slug = generateSlug(product.name);
                    const image = featuredImage(product);
                    return (
                      <div
                        key={product.id}
                        className="group relative np-card np-card-hover overflow-hidden flex flex-col"
                      >
                        {image && (
                          <div className="relative w-full aspect-square bg-[#f7f2e7] border-b border-[#b8913a]/15 overflow-hidden">
                            <Image
                              src={image}
                              alt={`${product.name} — pure A2 desi cow bilona ghee`}
                              fill
                              sizes="(max-width: 640px) 100vw, 50vw"
                              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                            />
                          </div>
                        )}
                        <div className="p-6 md:p-7 flex flex-col flex-1">
                          <h3 className="np-display text-lg md:text-xl leading-tight mb-3">
                            <Link
                              href={`/products/${slug}`}
                              className="transition-colors hover:text-[#8a6820] before:absolute before:inset-0 before:content-['']"
                            >
                              {product.name}
                            </Link>
                          </h3>
                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-2 mb-5">
                            <span className="np-numeral text-2xl tabular-nums">₹{product.price}</span>
                            {product.max_price &&
                              Number(product.max_price) > Number(product.price) && (
                                <span className="text-sm text-[#8a7a55] line-through tabular-nums">
                                  ₹{product.max_price}
                                </span>
                              )}
                            {product.size && (
                              <span className="np-chip ml-auto">
                                {product.size}
                              </span>
                            )}
                          </div>
                          <span className="np-link inline-flex self-start mt-auto">
                            View details
                            <ArrowRight size={13} />
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {/* What A2 means */}
          <section
            className="np-surface-alt np-grain py-16 md:py-24 px-4 sm:px-6"
            aria-labelledby="what-a2"
          >
            <div className="container mx-auto max-w-6xl grid lg:grid-cols-12 gap-8 lg:gap-16">
              <div className="lg:col-span-5">
                <div className="np-eyebrow np-eyebrow--left">The milk</div>
                <h2 id="what-a2" className="np-display text-3xl sm:text-4xl md:text-[2.75rem]">
                  What <em>&ldquo;A2&rdquo;</em> actually means
                </h2>
              </div>
              <div className="lg:col-span-7 np-prose lg:border-l lg:border-[#b8913a]/20 lg:pl-12">
                <p>
                  Cow&apos;s milk carries beta-casein protein in one of two
                  variants, A1 or A2, depending on the animal&apos;s genetics.
                  Indigenous Indian breeds produce predominantly A2. Many of the
                  high-yield crossbred cattle that supply industrial dairy produce
                  A1 instead, because those breeds were selected for volume rather
                  than for what the milk carries.
                </p>
                <p>
                  A lot of people who find ordinary dairy heavy report that A2
                  sits easier on them. The research on why is still being argued
                  over, and we are not going to overstate it — what we can say is
                  that A2 is the milk Indian households cooked with for
                  generations, and it is the only milk we buy.
                </p>
                <p className="mb-0">
                  &ldquo;Desi&rdquo; is the other half of the label. It refers to
                  the breed being native rather than crossbred. A jar marked A2
                  desi cow ghee should mean both things: native breed, and milk
                  that carries A2 beta-casein.
                </p>
              </div>
            </div>
          </section>

          {/* How it's made */}
          <section
            className="np-surface-dark np-on-dark np-grain py-16 md:py-24 px-4 sm:px-6 overflow-hidden"
            aria-labelledby="how-made"
          >
            {/* soft golden halo behind the heading */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[500px] rounded-full bg-[#e2c47a]/10 blur-3xl"
            />
            <div className="relative container mx-auto max-w-5xl">
              <SectionHeading
                id="how-made"
                eyebrow="The bilona method"
                title={
                  <>
                    How our <em>bilona cow ghee</em> is made
                  </>
                }
                lead={
                  <>
                    Roughly 30 litres of milk go into one litre of ghee, and the whole
                    cycle takes about four times as long as the industrial route. That
                    is the entire reason bilona ghee costs what it does.
                  </>
                }
              />
              <ol className="border-t border-[#e2c47a]/15">
                {process.map((item, i) => (
                  <li
                    key={item.step}
                    className="group grid grid-cols-[auto_1fr] gap-x-5 md:gap-x-10 items-start py-7 md:py-9 border-b border-[#e2c47a]/15"
                  >
                    <span className="np-numeral w-9 md:w-14 text-4xl md:text-5xl tabular-nums transition-transform duration-500 group-hover:-translate-y-1">
                      {i + 1}
                    </span>
                    <div className="md:grid md:grid-cols-12 md:gap-10 md:items-baseline">
                      <h3 className="np-display text-xl md:text-2xl mb-2 md:mb-0 md:col-span-4">
                        {item.step}
                      </h3>
                      <p className="md:col-span-8 text-[15px] md:text-base text-[#e9e1cc]/70 leading-relaxed">
                        {item.body}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
              <p className="text-sm md:text-[15px] text-[#e9e1cc]/60 leading-relaxed mt-10 text-center max-w-2xl mx-auto">
                We buy from {FARM_LINE}, which is why batches are small and why
                stock occasionally runs out rather than being topped up from
                somewhere else.
              </p>
            </div>
          </section>

          {/* Cow vs buffalo */}
          <section
            className="np-surface py-16 md:py-24 px-4 sm:px-6"
            aria-labelledby="cow-vs-buffalo"
          >
            <div className="container mx-auto max-w-4xl">
              <SectionHeading
                id="cow-vs-buffalo"
                eyebrow="Side by side"
                title={
                  <>
                    Cow ghee or <em>buffalo ghee</em>?
                  </>
                }
                lead={
                  <>
                    We make both, and we will not pretend one is simply better. They
                    behave differently in the pan and on the plate.
                  </>
                }
              />
              <div className="overflow-x-auto rounded-[1.1rem] shadow-[0_24px_50px_-34px_rgba(60,45,20,0.45)]">
                <table className="np-table min-w-[32rem]">
                  <caption className="sr-only">
                    A2 desi cow ghee compared with A2 buffalo bilona ghee
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col" className="w-36">&nbsp;</th>
                      <th scope="col">A2 Desi Cow Ghee</th>
                      <th scope="col">A2 Buffalo Ghee</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ["Colour", "Deep golden", "Pale ivory, almost white"],
                      ["Texture", "Softer, grainy when set", "Denser, firmer at room temperature"],
                      ["Weight on the stomach", "Lighter, easier to digest", "Heavier, more sustaining"],
                      ["Fat content", "Slightly lower; more carotene", "Higher; more calcium and phosphorus"],
                      ["Cooks best", "Dal, roti, khichdi, rice", "Halwa, laddoo, sweets, deep frying"],
                      ["Traditionally used for", "Daily cooking, ayurvedic preparations", "Strength, cold weather, festive food"],
                    ].map(([label, cow, buffalo]) => (
                      <tr key={label}>
                        <th
                          scope="row"
                          className="bg-[#f6efdf] text-[#1b261b] text-sm font-semibold normal-case tracking-normal align-top border-t border-[#b8913a]/15"
                        >
                          {label}
                        </th>
                        <td>{cow}</td>
                        <td>{buffalo}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-sm text-[#526050] leading-relaxed mt-6 text-center">
                Want the buffalo one instead?{" "}
                <Link
                  href="/products"
                  className="text-[#1b3324] font-semibold underline decoration-[#b8913a]/60 underline-offset-4 hover:decoration-[#b8913a] transition-colors"
                >
                  See the full range
                </Link>
                , or read{" "}
                <Link
                  href="/bilona-ghee"
                  className="text-[#1b3324] font-semibold underline decoration-[#b8913a]/60 underline-offset-4 hover:decoration-[#b8913a] transition-colors"
                >
                  how to choose pure bilona ghee
                </Link>
                .
              </p>
            </div>
          </section>

          {/* Using it */}
          <section
            className="np-surface-alt np-grain py-16 md:py-24 px-4 sm:px-6"
            aria-labelledby="using"
          >
            <div className="container mx-auto max-w-6xl grid lg:grid-cols-12 gap-8 lg:gap-16 items-start">
              <div className="lg:col-span-5">
                <div className="np-eyebrow np-eyebrow--left">In the kitchen</div>
                <h2 id="using" className="np-display text-3xl sm:text-4xl md:text-[2.75rem]">
                  Using it, and <em>keeping it</em>
                </h2>
              </div>
              <ul className="lg:col-span-7 np-card px-5 sm:px-7 md:px-9 py-2">
                {[
                  "A spoon into hot dal or over rice just before serving — this is where cow ghee is at its best, and where the aroma actually comes through.",
                  "For tempering, let the ghee melt fully and shimmer before the seeds go in. It handles the heat; it just should not be smoking.",
                  "Brush it on rotis and parathas straight off the tawa rather than into the dough — you use less and taste more.",
                  "Store the jar closed, away from sunlight, and always use a dry spoon. Water is the only thing that spoils ghee.",
                  "No refrigeration needed. Unopened it keeps 12 months; opened, use within about 6 months while it is aromatic.",
                ].map((line) => (
                  <li
                    key={line}
                    className="flex gap-4 py-5 border-b border-[#b8913a]/15 last:border-b-0 text-[15px] text-[#526050] leading-relaxed"
                  >
                    <span aria-hidden="true" className="np-medallion w-8 h-8 mt-0.5">
                      <Check size={14} strokeWidth={2} />
                    </span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* FAQ */}
          <section
            className="np-surface py-16 md:py-24 px-4 sm:px-6"
            aria-labelledby="faq"
          >
            <div className="container mx-auto max-w-6xl grid lg:grid-cols-12 gap-8 lg:gap-16 items-start">
              <div className="lg:col-span-4 lg:sticky lg:top-32">
                <div className="np-eyebrow np-eyebrow--left">Good to know</div>
                <h2 id="faq" className="np-display text-3xl sm:text-4xl">
                  A2 desi cow ghee: <em>common questions</em>
                </h2>
              </div>
              <div className="lg:col-span-8 border-t border-[#b8913a]/25">
                {faqs.map((f) => (
                  <div
                    key={f.q}
                    className="flex gap-4 md:gap-5 py-6 md:py-7 border-b border-[#b8913a]/20"
                  >
                    <span aria-hidden="true" className="text-[#b8913a] text-xs leading-7 shrink-0">
                      ✦
                    </span>
                    <div>
                      <h3 className="text-base md:text-lg font-semibold text-[#1b261b] leading-snug tracking-[-0.01em] mb-2">
                        {f.q}
                      </h3>
                      <p className="text-[15px] text-[#526050] leading-relaxed">{f.a}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Related reading — pushes authority from the blog into this page */}
          <div className="np-surface-alt np-grain py-16 md:py-24 px-4 sm:px-6">
            <div className="container mx-auto max-w-4xl">
              <section aria-labelledby="reading">
                <div className="text-center mb-8 md:mb-10">
                  <div className="np-eyebrow">From the journal</div>
                  <h2 id="reading" className="np-display text-2xl md:text-3xl">
                    Read next
                  </h2>
                </div>
                <ul className="grid sm:grid-cols-2 gap-4 md:gap-5">
                  {relatedReading.map((post) => (
                    <li key={post.href}>
                      <Link
                        href={post.href}
                        className="group np-card np-card-hover flex items-center justify-between gap-4 h-full p-5 md:p-6 text-[15px] font-semibold text-[#1b261b] leading-snug hover:text-[#1b3324]"
                      >
                        <span>{post.title}</span>
                        <span
                          aria-hidden="true"
                          className="np-medallion w-9 h-9 transition-transform duration-300 group-hover:translate-x-0.5"
                        >
                          <ArrowRight size={14} />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>

              <p className="text-xs text-[#8a7a55] leading-relaxed border-t border-[#b8913a]/20 pt-6 mt-14 md:mt-16 text-center max-w-2xl mx-auto">
                Nothing on this page is medical advice. Ghee is a food, and how much
                of it suits you depends on your own diet and health — talk to a
                doctor or dietitian for anything specific to you.
              </p>
            </div>
          </div>
        </main>
      </div>
    </>
  );
}
