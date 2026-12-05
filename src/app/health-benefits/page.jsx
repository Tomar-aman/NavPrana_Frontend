import {
  ArrowLeft,
  ArrowRight,
  Heart,
  Brain,
  Zap,
  Shield,
  Sparkles,
  Leaf,
  Plus,
  Flame,
  Sunrise,
  Wheat,
  CakeSlice,
} from "lucide-react";
import Link from "next/link";
import PageHero from "../../../components/premium/PageHero";
import SectionHeading from "../../../components/premium/SectionHeading";
import CtaBand from "../../../components/premium/CtaBand";

export const metadata = {
  title: "Health Benefits of Pure Desi Bilona Ghee",
  description:
    "Discover the incredible health benefits of pure desi bilona ghee — heart health, brain function, energy, immune support, skin care, and digestive health. Learn how traditional A2 bilona ghee is made and used.",
  // No `keywords` field — Google has ignored <meta name="keywords">
  // since 2009. Target terms belong in visible headings and body copy.
  openGraph: {
    title: "Health Benefits of Pure Desi Bilona Ghee | NavPrana Organics — Best Ghee in India",
    description:
      "Discover the powerful health benefits of traditional A2 bilona desi ghee — from heart health to brain function.",
    url: "/health-benefits",
  },
  alternates: {
    canonical: "/health-benefits",
  },
};

import { SITE_URL } from "@/lib/site";

/**
 * AEO-targeted Q&As — direct answer in the first sentence, 40–70 words each.
 * Rendered visibly on the page AND emitted as FAQPage JSON-LD (Google requires
 * the schema content to be visible on the page).
 */
const healthFaqs = [
  {
    question: "How much ghee should I eat per day?",
    answer:
      "1–2 teaspoons of ghee per day is considered a moderate, healthy intake for most adults. Modern research shows moderate ghee consumption does not significantly increase cardiovascular risk in healthy individuals. Ghee is calorie-dense, so consistency in small amounts — with meals, rotis, or warm milk — works better than large quantities.",
  },
  {
    question: "Is ghee healthier than butter?",
    answer:
      "Ghee has two clear advantages over butter: a much higher smoke point (around 250°C / 485°F vs 177°C / 350°F for butter), making it safer for Indian cooking, frying and tadka, and it is virtually lactose-free and casein-free because milk solids are removed. Calorie and fat content are similar, but ghee is richer in butyrate and fat-soluble vitamins A, D, E and K.",
  },
  {
    question: "Which is better — cow ghee or buffalo ghee?",
    answer:
      "Both are healthy; they serve different needs. Cow ghee is lighter and easier to digest, making it ideal for daily use. Buffalo ghee is denser and more nutrient-rich — higher in butyric acid, calcium and phosphorus — offering more energy, which suits growing children, active lifestyles, and rich traditional recipes. In Ayurveda, buffalo ghee is valued for strength and better sleep.",
  },
  {
    question: "What are the benefits of eating ghee on an empty stomach?",
    answer:
      "A teaspoon of ghee on an empty stomach in the morning supports digestion, lubricates the gut, and provides steady energy. Its healthy fats keep you feeling full longer, which can support weight management. The butyric acid in pure bilona ghee also helps nourish the gut lining and reduce inflammation.",
  },
  {
    question: "Can babies eat ghee?",
    answer:
      "Yes — babies can start ghee at around 6 months of age, when solids are introduced. Begin with 2–3 drops (about ¼ teaspoon) stirred into cooled dal or khichdi once a day, increasing slowly with age. Ghee supports a baby's brain development, digestion, immunity, and weight gain. Always consult your pediatrician first, especially if there is a milk allergy.",
  },
  {
    question: "Is ghee lactose-free?",
    answer:
      "Yes, pure ghee is virtually lactose-free and casein-free. During the traditional Bilona process, milk solids — which contain the lactose and casein — are separated and removed, leaving pure golden butterfat. This is why most people with lactose intolerance or dairy sensitivity can enjoy ghee comfortably.",
  },
  {
    question: "How can I check if my ghee is pure?",
    answer:
      "Pure desi ghee is golden yellow, has a distinct nutty aroma, and develops a natural grainy (danedar) texture at room temperature. It melts instantly on a warm palm or spoon. Check the label: authentic bilona ghee lists a single ingredient — curd-churned butterfat — with no refined oils, additives, colours, or preservatives, and carries FSSAI certification.",
  },
  {
    question: "Does ghee with warm milk at night help?",
    answer:
      "Yes — a teaspoon of ghee in warm milk before bed is a time-tested Ayurvedic remedy. It can improve sleep quality, ease constipation by lubricating the digestive tract, soothe joints, and calm the nervous system. Buffalo ghee in particular is considered cooling and sleep-promoting in Ayurveda.",
  },
];

// FAQPage JSON-LD — mirrors the visible FAQ section below
const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: healthFaqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: faq.answer,
    },
  })),
};

// Article JSON-LD — health content page
const articleJsonLd = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: "Health Benefits of Pure Desi Bilona Ghee",
  description:
    "The science-backed health benefits of pure desi bilona ghee — heart health, brain function, energy, immunity, skin, and digestion — plus nutrition facts and how to use ghee daily.",
  url: `${SITE_URL}/health-benefits`,
  image: `${SITE_URL}/opengraph-image`,
  author: {
    "@type": "Organization",
    name: "NavPrana Organics",
    url: SITE_URL,
  },
  publisher: {
    "@type": "Organization",
    name: "NavPrana Organics",
    logo: {
      "@type": "ImageObject",
      url: `${SITE_URL}/opengraph-image`,
    },
  },
  mainEntityOfPage: `${SITE_URL}/health-benefits`,
};

const Page = () => {
  const benefits = [
    {
      icon: Heart,
      title: "Heart Health",
      description:
        "Rich in healthy fats that support cardiovascular function and help maintain cholesterol levels.",
      details: [
        "Contains beneficial fatty acids",
        "Supports healthy cholesterol levels",
        "Promotes cardiovascular wellness",
        "Natural source of CLA (Conjugated Linoleic Acid)",
      ],
    },
    {
      icon: Brain,
      title: "Brain Function",
      description:
        "Essential fatty acids that nourish the brain and support cognitive function and memory.",
      details: [
        "Enhances memory and concentration",
        "Supports nervous system health",
        "Rich in DHA and omega-3 fatty acids",
        "Improves mental clarity",
      ],
    },
    {
      icon: Zap,
      title: "Energy Boost",
      description:
        "Quick source of energy that helps fuel your body and maintain stamina throughout the day.",
      details: [
        "Instant energy from medium-chain fatty acids",
        "Improves physical endurance",
        "Supports metabolic function",
        "Enhances athletic performance",
      ],
    },
    {
      icon: Shield,
      title: "Immune Support",
      description:
        "Packed with vitamins and antioxidants that strengthen your body's natural defense system.",
      details: [
        "Rich in fat-soluble vitamins A, D, E, K",
        "Contains powerful antioxidants",
        "Supports immune system function",
        "Has anti-inflammatory properties",
      ],
    },
    {
      icon: Sparkles,
      title: "Skin & Hair",
      description:
        "Nourishes skin from within and promotes healthy, lustrous hair growth.",
      details: [
        "Natural moisturizer for skin",
        "Promotes healthy hair growth",
        "Rich in vitamin E",
        "Anti-aging properties",
      ],
    },
    {
      icon: Leaf,
      title: "Digestive Health",
      description:
        "Aids digestion and helps maintain a healthy gut microbiome for better nutrient absorption.",
      details: [
        "Improves digestion and absorption",
        "Supports gut health",
        "Helps with lactose intolerance",
        "Balances stomach acidity",
      ],
    },
  ];

  const nutritionalFacts = [
    {
      nutrient: "Vitamin A",
      amount: "684 IU",
      benefit: "Eye health and immune function",
    },
    {
      nutrient: "Vitamin D",
      amount: "15 IU",
      benefit: "Bone health and calcium absorption",
    },
    {
      nutrient: "Vitamin E",
      amount: "2.8 mg",
      benefit: "Antioxidant protection",
    },
    {
      nutrient: "Vitamin K",
      amount: "8.6 mcg",
      benefit: "Blood clotting and bone health",
    },
    {
      nutrient: "CLA",
      amount: "High content",
      benefit: "Fat metabolism and immune support",
    },
    {
      nutrient: "Butyric Acid",
      amount: "Natural source",
      benefit: "Gut health and inflammation reduction",
    },
  ];

  return (
    <div className="np-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      {/* Header */}
      {/* <header className="bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="container mx-auto px-4 py-6 flex items-center justify-between md:px-15">
          <Link
            href="/"
            className="flex items-center space-x-2 text-foreground hover:text-primary transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
            <span>Back to Home</span>
          </Link>
          <h1 className="text-3xl font-bold text-gradient">Health Benefits</h1>
          <div></div>
        </div>
      </header> */}

      <main>
        {/* Hero Section */}
        <PageHero
          tone="dark"
          eyebrow="Health & Nutrition"
          title={
            <>
              Health Benefits of Pure Desi <em>Bilona Ghee</em>
            </>
          }
          lead={
            <>
              Discover the incredible health benefits of pure desi bilona ghee — an
              ancient superfood that has been nourishing families for thousands of
              years. Our A2 bilona ghee is hand-churned the traditional way, with nothing added.
            </>
          }
        />

        {/* Benefits Grid */}
        <section className="np-surface py-16 md:py-24 px-4 sm:px-6">
          <div className="container mx-auto max-w-6xl grid md:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
            {benefits.map((benefit, index) => (
              <div
                key={index}
                className="group np-card np-card-hover p-7 md:p-8 flex flex-col"
              >
                <div className="text-center">
                  <div className="np-medallion w-16 h-16 mx-auto mb-5 transition-transform duration-500 group-hover:scale-110">
                    <benefit.icon className="h-6 w-6" strokeWidth={1.6} />
                  </div>
                  <h3 className="np-display text-xl md:text-[1.35rem] mb-3">{benefit.title}</h3>
                  <p className="text-[15px] text-[#526050] leading-relaxed mb-6">
                    {benefit.description}
                  </p>
                </div>
                <ul className="space-y-2.5 border-t border-[#b8913a]/20 pt-5 mt-auto">
                  {benefit.details.map((detail, detailIndex) => (
                    <li key={detailIndex} className="flex items-center text-sm text-[#3d4a3c]">
                      <span
                        aria-hidden="true"
                        className="w-1.5 h-1.5 rotate-45 bg-[#b8913a] mr-3 flex-shrink-0"
                      />
                      {detail}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Nutritional Facts */}
        <section className="np-surface-dark np-on-dark np-grain py-16 md:py-24 px-4 sm:px-6 overflow-hidden">
          {/* soft golden halo behind the heading */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[500px] rounded-full bg-[#e2c47a]/10 blur-3xl"
          />
          <div className="relative container mx-auto max-w-6xl">
            <SectionHeading
              eyebrow="What's inside"
              title={
                <>
                  Nutritional <em>Profile</em>
                </>
              }
              lead={
                <>
                  Per 100g serving of our premium pure desi bilona ghee contains essential
                  nutrients your body needs for optimal health.
                </>
              }
            />
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
              {nutritionalFacts.map((fact, index) => (
                <div
                  key={index}
                  className="np-glass p-6 md:p-8 text-center"
                >
                  <h4 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#e2c47a] mb-3">
                    {fact.nutrient}
                  </h4>
                  <p className="np-numeral text-3xl md:text-4xl tabular-nums mb-3">{fact.amount}</p>
                  <p className="text-sm text-[#e9e1cc]/70 leading-relaxed">{fact.benefit}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How to Use */}
        <section className="np-surface-alt np-grain py-16 md:py-24 px-4 sm:px-6">
          <div className="container mx-auto max-w-6xl">
            <SectionHeading
              eyebrow="Everyday rituals"
              title={
                <>
                  How to Incorporate Ghee in <em>Your Diet</em>
                </>
              }
            />
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6">
              {[
                {
                  icon: Flame,
                  title: "Cooking",
                  desc: "Use for sautéing, frying, and roasting. High smoke point makes it perfect for all cooking methods.",
                },
                {
                  icon: Sunrise,
                  title: "Morning Ritual",
                  desc: "Add a teaspoon to warm water or milk in the morning for better digestion and energy.",
                },
                {
                  icon: Wheat,
                  title: "With Rotis",
                  desc: "Spread on warm rotis or parathas for enhanced flavor and nutritional benefits.",
                },
                {
                  icon: CakeSlice,
                  title: "Desserts",
                  desc: "Perfect for making traditional sweets and adding richness to desserts.",
                },
              ].map((item, i) => (
                <div
                  key={i}
                  className="np-card np-card-hover p-7 md:p-8 text-center flex flex-col items-center"
                >
                  <div className="np-medallion w-14 h-14 mb-5">
                    <item.icon className="h-5 w-5" strokeWidth={1.6} />
                  </div>
                  <h4 className="np-display text-lg md:text-xl mb-2.5">{item.title}</h4>
                  <p className="text-sm text-[#5f6b5c] leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ Section — AEO: direct answers to the questions people ask
            Google & AI assistants about ghee (matches FAQPage JSON-LD above) */}
        <section className="np-surface pt-16 md:pt-24 px-4 sm:px-6">
          <div className="container mx-auto max-w-3xl">
            <SectionHeading
              eyebrow="Questions & answers"
              title={
                <>
                  Ghee Health Questions, <em>Answered</em>
                </>
              }
              lead={
                <>
                  Straight answers to the most common questions about desi ghee,
                  backed by tradition and modern nutrition science.
                </>
              }
            />
            <div className="border-t border-[#b8913a]/25">
              {healthFaqs.map((faq, index) => (
                <details
                  key={index}
                  className="group border-b border-[#b8913a]/20"
                >
                  <summary className="flex items-start justify-between gap-5 py-5 md:py-6 cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                    <h3 className="text-base md:text-lg font-semibold text-[#1b261b] leading-snug transition-colors group-hover:text-[#1b3324]">
                      {faq.question}
                    </h3>
                    <span
                      aria-hidden="true"
                      className="w-8 h-8 shrink-0 rounded-full ring-1 ring-[#b8913a]/45 flex items-center justify-center text-[#8a6820] transition-all duration-300 group-open:rotate-45 group-open:bg-[#12201a] group-open:text-[#f0d790] group-open:ring-[#12201a]"
                    >
                      <Plus size={15} />
                    </span>
                  </summary>
                  <p className="pb-6 md:pr-12 text-[15px] text-[#526050] leading-relaxed">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <div className="np-surface py-16 md:py-24 px-4 sm:px-6">
          <div className="container mx-auto max-w-6xl">
            <CtaBand
              eyebrow="From Chambal to your kitchen"
              title={
                <>
                  Start Your Health Journey with the <em>Best Bilona Ghee in India</em>
                </>
              }
              lead={
                <>
                  Experience the incredible benefits of pure desi bilona ghee and transform
                  your health naturally. Buy pure bilona ghee online from NavPrana Organics.
                </>
              }
            >
              <Link href="/products" className="np-btn-gold">
                Shop Premium Ghee
                <ArrowRight size={15} />
              </Link>
            </CtaBand>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Page;
