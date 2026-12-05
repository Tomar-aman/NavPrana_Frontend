import Link from "next/link";
import Image from "next/image";
import { CheckCircle2, Leaf, Award, Truck, ArrowRight, XCircle } from "lucide-react";
import { SITE_URL, getProducts, milkType, featuredImage } from "@/lib/site";
import { generateSlug } from "@/utils/slug";
import { fetchPricingServer } from "@/lib/pricing";
import PageHero from "../../../components/premium/PageHero";
import SectionHeading from "../../../components/premium/SectionHeading";

/*
 * =============================================================================
 * Commercial landing page for "bilona ghee", "pure bilona ghee", "best bilona
 * ghee" and "bilona ghee price". Search Console showed these queries landing on
 * individual 500 ml / 1 litre product pages at positions 30-50 — Google ranks a
 * category page for a category query, and the site had none for bilona.
 *
 * Facts here must stay consistent with /a2-desi-cow-ghee, productGuide.js and
 * public/llms.txt. Same rule as there: no medical claims.
 * =============================================================================
 */

const checklist = [
  {
    title: "It starts from curd, not cream",
    body: "Real bilona ghee is made from whole milk set into curd. If a brand cannot tell you that the milk was cultured before churning, it is most likely cream ghee with a bilona label.",
  },
  {
    title: "The price makes sense",
    body: "Roughly 30 litres of milk go into one litre of bilona ghee. A litre selling at the price of ordinary dairy ghee cannot have been made this way — the milk alone costs more than that.",
  },
  {
    title: "The source is named",
    body: "A good bilona ghee tells you which animal the milk came from (desi cow or buffalo) and where. 'Pure ghee' with no source is a marketing phrase, not information.",
  },
  {
    title: "Nothing is added",
    body: "The ingredient list should read one thing: ghee, or the milk fat it came from. No vanaspati, palm oil, colour, flavour or preservative.",
  },
  {
    title: "It is certified and lab tested",
    body: "FSSAI licensing is the legal minimum. Ask for batch lab reports too — a maker who tests will show them.",
  },
  {
    title: "It passes the home tests",
    body: "Melted, it should turn clear almost at once with no white residue. Chilled in a glass, it should set as one even layer. Ghee cut with vegetable fat separates.",
  },
];

const faqs = [
  {
    q: "What is bilona ghee?",
    a: "Bilona ghee is ghee made by the traditional curd-churn method. Whole milk is boiled and set into curd overnight, the curd is churned with a wooden bilona to separate the makkhan (butter), and only that butter is slowly simmered into ghee. Most ghee on shelves skips the curd and churning and is made from cream separated by a centrifuge.",
  },
  {
    q: "Which is the best bilona ghee?",
    a: "The best bilona ghee is the one you can verify: made from curd rather than cream, with the milk source and region named, nothing added, FSSAI certified and lab tested, and priced in line with the 30 or so litres of milk it takes. Use the checklist on this page to judge any brand, including ours.",
  },
  {
    q: "Why is bilona ghee so expensive?",
    a: "Because of the milk and the time. Bilona needs roughly 30 litres of milk for one litre of ghee and takes about four times as long as the cream route, with an overnight culture, hand-churning and slow simmering. Cheaper ghee is cheaper because it skips those steps.",
  },
  {
    q: "Is all bilona ghee A2?",
    a: "No. A2 depends on the animal, not the method. Bilona ghee from indigenous Indian cow breeds or native buffaloes is A2; bilona ghee from crossbred cattle is not. Look for both words — bilona for the method, A2 desi for the milk.",
  },
  {
    q: "Cow bilona ghee or buffalo bilona ghee — which should I buy?",
    a: "Cow bilona ghee is golden, lighter and the usual choice for everyday dal, roti, rice and for elders and children. Buffalo bilona ghee is white to pale cream, denser and richer, and suits sweets, deep frying and winter cooking. Many households keep both.",
  },
  {
    q: "Is 'bilona' a protected or certified term?",
    a: "No. There is no legal definition of bilona ghee in India, so any brand can print the word. That is why the method, the milk source, the lab report and the price matter more than the label.",
  },
  {
    q: "How long does bilona ghee last?",
    a: "Unopened, 12 months. Once opened, use it within about 6 months while the aroma is at its best. It needs no refrigeration — keep the jar closed, away from sunlight, and always use a dry spoon.",
  },
  {
    q: "Bilona ghee kya hota hai aur asli bilona ghee kaise pehchane?",
    a: "Bilona ghee dahi ko mathkar nikle makkhan se banta hai, cream se nahi. Asli pehchanne ke liye: brand doodh ka source aur area bataye, ingredient me sirf ghee ho, FSSAI aur lab report ho, aur ek chammach garam karne par turant saaf pighle aur koi safed residue na chhode.",
  },
];

const relatedReading = [
  {
    href: "/blog/what-is-bilona-ghee-method-explained",
    title: "What is bilona ghee? The method, step by step",
  },
  {
    href: "/blog/why-buffalo-a2-bilona-ghee-is-expensive",
    title: "Why bilona ghee costs more than regular ghee",
  },
  {
    href: "/blog/identify-pure-a2-buffalo-bilona-ghee",
    title: "How to identify pure bilona ghee at home",
  },
  {
    href: "/blog/cow-ghee-vs-buffalo-ghee-which-is-better",
    title: "Cow ghee vs buffalo ghee: which one should you buy?",
  },
];

function priceFrom(products) {
  const prices = products
    .map((p) => Number(p.price))
    .filter((n) => Number.isFinite(n) && n > 0);
  return prices.length ? Math.min(...prices) : null;
}

export async function generateMetadata() {
  const [products, pricing] = await Promise.all([getProducts(), fetchPricingServer()]);
  const from = priceFrom(products);
  const freeAbove = `₹${Math.round(Number(pricing.free_shipping_threshold))}`;

  const title = "Buy Pure Bilona Ghee Online — Hand-Churned A2 Ghee";
  const description =
    "Buy pure bilona ghee online, hand-churned from cultured curd in the Chambal valley. A2 desi cow and buffalo ghee" +
    (from ? ` from ₹${from}.` : ".") +
    ` 100% natural, FSSAI certified, lab tested. Free shipping above ${freeAbove}.`;

  return {
    title,
    description,
    openGraph: { title, description, url: "/bilona-ghee", type: "website" },
    twitter: { card: "summary_large_image", title, description },
    alternates: { canonical: "/bilona-ghee" },
  };
}

export default async function Page() {
  const [all, pricing] = await Promise.all([getProducts(), fetchPricingServer()]);
  // Cow first: it is the larger search market and the everyday pick.
  const products = [...all].sort(
    (a, b) => (milkType(a) === "cow" ? 0 : 1) - (milkType(b) === "cow" ? 0 : 1),
  );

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
        name: "Bilona Ghee",
        item: `${SITE_URL}/bilona-ghee`,
      },
    ],
  };

  const itemListJsonLd = products.length > 0 && {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Pure A2 Bilona Ghee Collection — Cow & Buffalo",
    description:
      "Buy pure bilona ghee hand-churned from cultured curd. Grass-fed, FSSAI certified.",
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
            eyebrow="Traditional Curd-Churn Method"
            breadcrumbs={[
              { label: "Home", href: "/" },
              { label: "Bilona Ghee" },
            ]}
            title={
              <>
                Pure Bilona Ghee, made from curd and <em>churned by hand</em>
              </>
            }
            lead={
              <>
                Whole milk from grass-fed desi cows and buffaloes in the Chambal
                valley, set into curd overnight, hand-churned with a wooden
                bilona, and slow-simmered in small batches at our unit in Morena,
                Madhya Pradesh. Around 30 litres of milk in every litre, and
                nothing else.
              </>
            }
          >
            <div className="flex flex-wrap justify-center gap-2">
              {[
                { icon: Leaf, label: "A2 desi cow & buffalo milk" },
                { icon: Award, label: "FSSAI certified, lab tested" },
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
                      Buy <em>bilona ghee</em> online
                    </>
                  }
                />
                <div className="grid sm:grid-cols-2 gap-6 md:gap-8">
                  {products.map((product) => {
                    const slug = generateSlug(product.name);
                    const image = featuredImage(product);
                    const kind =
                      milkType(product) === "cow"
                        ? "A2 desi cow bilona ghee"
                        : "A2 buffalo bilona ghee";
                    return (
                      <div
                        key={product.id}
                        className="group relative np-card np-card-hover overflow-hidden flex flex-col"
                      >
                        {image && (
                          <div className="relative w-full aspect-square bg-[#f7f2e7] border-b border-[#b8913a]/15 overflow-hidden">
                            <Image
                              src={image}
                              alt={`${product.name} — pure ${kind}`}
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

          {/* What bilona means */}
          <section
            className="np-surface-alt np-grain py-16 md:py-24 px-4 sm:px-6"
            aria-labelledby="what-bilona"
          >
            <div className="container mx-auto max-w-6xl grid lg:grid-cols-12 gap-8 lg:gap-16">
              <div className="lg:col-span-5">
                <div className="np-eyebrow np-eyebrow--left">The method</div>
                <h2 id="what-bilona" className="np-display text-3xl sm:text-4xl md:text-[2.75rem]">
                  What makes ghee <em>&ldquo;bilona&rdquo;</em>
                </h2>
              </div>
              <div className="lg:col-span-7 np-prose lg:border-l lg:border-[#b8913a]/20 lg:pl-12">
                <p>
                  A bilona is the wooden churning staff Indian households used to
                  turn curd into makkhan. Bilona ghee is ghee made that way: milk
                  is cultured into curd first, the curd is churned until the
                  butter lifts out, and only that butter is simmered down.
                </p>
                <p>
                  Most packaged ghee takes a shortcut. Cream is spun out of milk
                  in a centrifuge and heated straight into ghee — no curd, no
                  churning. It is quicker and far cheaper, and it is perfectly
                  legal to sell. It just is not the same product, and the aroma,
                  the grain and the price all show it.
                </p>
                <p className="mb-0">
                  One thing worth knowing before you buy: the word
                  &ldquo;bilona&rdquo; has no legal definition in India, so any
                  brand can print it. The checklist below is how to tell the
                  difference.
                </p>
              </div>
            </div>
          </section>

          {/* Bilona vs regular */}
          <section
            className="np-surface py-16 md:py-24 px-4 sm:px-6"
            aria-labelledby="bilona-vs-regular"
          >
            <div className="container mx-auto max-w-4xl">
              <SectionHeading
                id="bilona-vs-regular"
                eyebrow="Side by side"
                title={
                  <>
                    <em>Bilona ghee</em> vs regular ghee
                  </>
                }
              />
              <div className="overflow-x-auto rounded-[1.1rem] shadow-[0_24px_50px_-34px_rgba(60,45,20,0.45)]">
                <table className="np-table min-w-[32rem]">
                  <caption className="sr-only">
                    Bilona ghee compared with regular cream-based ghee
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col" className="w-36">&nbsp;</th>
                      <th scope="col">Bilona ghee</th>
                      <th scope="col">Regular (cream) ghee</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ["Starts from", "Whole milk set into curd", "Cream separated by centrifuge"],
                      ["Butter made by", "Churning curd with a bilona", "No churning — cream heated directly"],
                      ["Milk per litre", "About 30 litres", "Far less"],
                      ["Time taken", "Overnight culture + churning + slow simmer", "A few hours"],
                      ["Texture", "Natural grain (danedar) when set", "Often smooth and uniform"],
                      ["Aroma", "Deep, slightly tangy, nutty", "Milder"],
                      ["Price", "Higher — reflects the milk", "Lower"],
                    ].map(([label, bilona, regular]) => (
                      <tr key={label}>
                        <th
                          scope="row"
                          className="bg-[#f6efdf] text-[#1b261b] text-sm font-semibold normal-case tracking-normal align-top border-t border-[#b8913a]/15"
                        >
                          {label}
                        </th>
                        <td>{bilona}</td>
                        <td>{regular}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* Buyer's checklist — targets "best / pure bilona ghee" */}
          <section
            className="np-surface-dark np-on-dark np-grain py-16 md:py-24 px-4 sm:px-6 overflow-hidden"
            aria-labelledby="choose"
          >
            {/* soft golden halo behind the heading */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[500px] rounded-full bg-[#e2c47a]/10 blur-3xl"
            />
            <div className="relative container mx-auto max-w-5xl">
              <SectionHeading
                id="choose"
                eyebrow="Buyer's checklist"
                title={
                  <>
                    How to choose the <em>best pure bilona ghee</em>
                  </>
                }
                lead="Six things to check on any jar — ours included."
              />
              <ul className="grid sm:grid-cols-2 gap-4 md:gap-5">
                {checklist.map((item) => (
                  <li
                    key={item.title}
                    className="np-glass p-6 md:p-7"
                  >
                    <h3 className="np-display flex items-start gap-3 text-lg md:text-xl leading-snug mb-2.5">
                      <CheckCircle2 size={19} strokeWidth={1.7} className="text-[#e2c47a] shrink-0 mt-0.5" />
                      {item.title}
                    </h3>
                    <p className="text-sm md:text-[15px] text-[#e9e1cc]/70 leading-relaxed">
                      {item.body}
                    </p>
                  </li>
                ))}
              </ul>
              <div className="mt-6 md:mt-8 flex gap-4 rounded-2xl border border-[#e2c47a]/35 bg-[#e2c47a]/[0.07] p-5 md:p-6 text-sm md:text-[15px] text-[#f3e6c2] leading-relaxed">
                <XCircle size={18} className="shrink-0 mt-0.5 text-[#e2c47a]" />
                <p>
                  Be wary of &ldquo;bilona&rdquo; ghee priced like ordinary ghee,
                  labels that do not say which animal the milk came from, and
                  strongly yellow &ldquo;buffalo&rdquo; ghee — buffalo milk has
                  almost no beta-carotene, so pure buffalo ghee is white.
                </p>
              </div>
            </div>
          </section>

          {/* Cow vs buffalo */}
          <section
            className="np-surface-alt np-grain py-16 md:py-24 px-4 sm:px-6"
            aria-labelledby="cow-or-buffalo"
          >
            <div className="container mx-auto max-w-5xl">
              <SectionHeading
                id="cow-or-buffalo"
                eyebrow="Which one"
                title={
                  <>
                    Cow bilona ghee or <em>buffalo bilona ghee</em>?
                  </>
                }
              />
              <div className="grid sm:grid-cols-2 gap-6 md:gap-8">
                <div className="np-card np-card-hover p-7 md:p-9 flex flex-col">
                  <div className="np-eyebrow np-eyebrow--left">The everyday one</div>
                  <h3 className="np-display text-2xl md:text-[1.7rem] mb-3">A2 desi cow bilona ghee</h3>
                  <p className="text-[15px] text-[#526050] leading-relaxed mb-6">
                    Golden, lighter, with a warm nutty aroma. The everyday choice
                    for dal, roti, khichdi and rice, and the one most families
                    pick for elders and children.
                  </p>
                  <Link href="/a2-desi-cow-ghee" className="np-link inline-flex self-start mt-auto">
                    More about A2 desi cow ghee
                    <ArrowRight size={12} />
                  </Link>
                </div>
                <div className="np-surface-dark np-on-dark np-grain overflow-hidden rounded-3xl ring-1 ring-[#e2c47a]/25 shadow-[0_32px_68px_-34px_rgba(18,32,26,0.9)] p-7 md:p-9 flex flex-col">
                  <div className="np-eyebrow np-eyebrow--left">The richer one</div>
                  <h3 className="np-display text-2xl md:text-[1.7rem] mb-3">A2 buffalo bilona ghee</h3>
                  <p className="text-[15px] text-[#e9e1cc]/75 leading-relaxed mb-6">
                    White to pale cream, dense and rich, higher in fat, calcium
                    and phosphorus. Best for halwa, laddoo, deep frying and
                    winter cooking.
                  </p>
                  <Link
                    href="/blog/cow-ghee-vs-buffalo-ghee-which-is-better"
                    className="np-link inline-flex self-start mt-auto"
                  >
                    Compare cow and buffalo ghee
                    <ArrowRight size={12} />
                  </Link>
                </div>
              </div>
            </div>
          </section>

          {/* Price */}
          <section
            className="np-surface py-16 md:py-24 px-4 sm:px-6"
            aria-labelledby="price"
          >
            <div className="container mx-auto max-w-6xl grid lg:grid-cols-12 gap-8 lg:gap-16">
              <div className="lg:col-span-5">
                <div className="np-eyebrow np-eyebrow--left">The price</div>
                <h2 id="price" className="np-display text-3xl sm:text-4xl md:text-[2.75rem]">
                  Bilona ghee price: <em>why it costs what it does</em>
                </h2>
              </div>
              <div className="lg:col-span-7 np-prose lg:border-l lg:border-[#b8913a]/20 lg:pl-12">
                <p>
                  The price of a litre of bilona ghee is mostly the price of
                  about 30 litres of milk, plus a day and a half of culturing,
                  churning and simmering. Cream ghee needs a fraction of the milk
                  and a fraction of the time, which is why it sells for a
                  fraction of the price.
                </p>
                <p className="mb-0">
                  We buy from smallholder farming families along the Chambal and
                  make in small batches, so stock occasionally runs out rather
                  than being topped up from somewhere else. Current prices for
                  each jar are listed above; shipping is free on orders above
                  ₹{Math.round(pricing.free_shipping_threshold)}.
                </p>
              </div>
            </div>
          </section>

          {/* FAQ */}
          <section
            className="np-surface-alt np-grain py-16 md:py-24 px-4 sm:px-6"
            aria-labelledby="faq"
          >
            <div className="container mx-auto max-w-6xl grid lg:grid-cols-12 gap-8 lg:gap-16 items-start">
              <div className="lg:col-span-4 lg:sticky lg:top-32">
                <div className="np-eyebrow np-eyebrow--left">Good to know</div>
                <h2 id="faq" className="np-display text-3xl sm:text-4xl">
                  Bilona ghee: <em>common questions</em>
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
          <div className="np-surface py-16 md:py-24 px-4 sm:px-6">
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
