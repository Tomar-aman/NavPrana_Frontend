"use client";

import Link from "next/link";
import Image from "next/image";
import {
  Heart,
  Leaf,
  Users,
  Award,
  Clock,
  MapPin,
  Search,
  Sprout,
  ArrowRight,
} from "lucide-react";

import traditionalCowImage from "@/assets/buffalo.png";
import { motion } from "framer-motion";
import PageHero from "../../../components/premium/PageHero";
import SectionHeading from "../../../components/premium/SectionHeading";
import CtaBand from "../../../components/premium/CtaBand";
import InstagramPhone from "../../../components/InstagramPhone";

// ──────────────────────────────────────────────────────────
// 🎬 PASTE YOUR TWO FOUNDER INSTAGRAM REEL URLs BELOW
// ──────────────────────────────────────────────────────────
const FOUNDER_VIDEOS = [
  "https://www.instagram.com/p/DXORXgaids3/", // Founder Video 1
  "https://www.instagram.com/p/DVI-shzCSNv/", // Founder Video 2
];

const Page = () => {
  const values = [
    {
      icon: Search,
      title: "Chambal Origins",
      description:
        "Rooted in the pristine, untouched lands of the Chambal valley in Madhya Pradesh.",
    },
    {
      icon: Leaf,
      title: "Absolutely Natural",
      description:
        "No preservatives, no additives. Just pure, farm-fresh produce as nature intended.",
    },
    {
      icon: Users,
      title: "Community of Esah",
      description:
        "We empower the local farmers of Village Esah, preserving their traditional way of life.",
    },
    {
      icon: Sprout,
      title: "Beyond Just Ghee",
      description:
        "Starting with Ghee, we are on a mission to bring a complete range of pure, traditionally made food staples to your table.",
    },
  ];

  const timeline = [
    {
      year: "2024",
      title: "The Discovery",
      description:
        "During travels through the Chambal region, we discovered the untapped purity of Village Esah in Morena.",
    },
    {
      year: "2025",
      title: "The Foundation",
      description:
        "We spent months with farmers in Esah, Morena, setting up a supply chain that honors fair trade and quality.",
    },
    {
      year: "Late 2025",
      title: "NavPrana is Born",
      description:
        "NavPrana Organics was established as a clean food company, dedicated to bridging the gap between rural purity and urban needs.",
    },
    {
      year: "2026",
      title: "The First Launch",
      description:
        "We introduce our flagship product: Pure Buffalo Ghee, bringing the authentic taste of Chambal to the world.",
    },
  ];

  return (
    <div className="np-page">
      <PageHero
        tone="dark"
        eyebrow="Our Story"
        title={
          <>
            Purity from the Heart of <em>Chambal</em>
          </>
        }
        lead="NavPrana Organics is a clean food company on a mission. Our journey begins with the golden elixir—Ghee—sourced directly from the untouched ravines of Madhya Pradesh."
      />

      <main>
        {/* Story */}
        <section className="np-surface py-16 md:py-24 px-4 sm:px-6">
          <div className="container mx-auto max-w-6xl grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div>
              <div className="np-eyebrow np-eyebrow--left">Village Esah, Morena</div>
              <h2 className="np-display text-3xl sm:text-4xl md:text-[2.75rem] mb-6">
                Our Roots in <em>Village Esah</em>
              </h2>
              <div className="space-y-4 text-[15px] md:text-base text-[#526050] leading-relaxed">
                <p>
                  NavPrana Organics was born from a simple realization: the food on
                  our city shelves lacked the soul and purity of the village. As
                  explorers at heart, we traveled deep into the{" "}
                  <strong className="text-[#1b261b]">Chambal region of Morena, Madhya Pradesh</strong>, looking
                  for authentic sources of nutrition.
                </p>
                <p>
                  We found our answer in <strong className="text-[#1b261b]">Village Esah</strong>.
                </p>
                <p>
                  Here, amidst the rugged beauty of Chambal, farming isn&apos;t a
                  business—it&apos;s a way of life. The soil is rich, the air is clean,
                  and the cattle graze freely on natural pastures.
                </p>
                <p>
                  While we are launching with our premium{" "}
                  <strong className="text-[#1b261b]">pure desi Buffalo A2 Bilona Ghee</strong> as our first offering, NavPrana is
                  more than just a dairy brand. We are building a portfolio of
                  traditionally made food products — starting with bilona ghee — that bring the raw, unadulterated power of
                  nature straight to your kitchen. Buy pure bilona ghee online from NavPrana Organics.
                </p>
              </div>
            </div>
            <div className="np-frame rounded-[2rem] mr-3 mb-3 md:mr-4 md:mb-4">
              <div className="relative h-72 sm:h-96 lg:h-[520px] rounded-[2rem] overflow-hidden ring-1 ring-[#b8913a]/20 shadow-[0_40px_80px_-40px_rgba(60,45,20,0.6)]">
                <Image
                  src={traditionalCowImage}
                  alt="Buffaloes in Chambal Valley — Source of NavPrana's pure A2 buffalo bilona ghee"
                  fill
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Meet the Founders Video Section */}
        <section className="np-surface-alt np-grain py-16 md:py-24 px-4 sm:px-6">
          <div className="container mx-auto max-w-5xl">
            <SectionHeading
              eyebrow="Hear from Us"
              title={
                <>
                  From Our <em>Founders</em>
                </>
              }
              lead="Watch our founders share the story, values, and vision that drive NavPrana Organics."
            />

            <div className="flex flex-wrap justify-center gap-10 md:gap-14">
              {FOUNDER_VIDEOS.map((url, index) => (
                <InstagramPhone
                  key={index}
                  url={url}
                  title={`Founder Video ${index + 1}`}
                  caption="From the founders of NavPrana Organics — the story behind every jar."
                />
              ))}
            </div>
          </div>
        </section>

        {/* Values */}
        <section className="np-surface py-16 md:py-24 px-4 sm:px-6">
          <div className="container mx-auto max-w-6xl">
            <SectionHeading
              eyebrow="What we stand for"
              title={
                <>
                  Our Core <em>Values</em>
                </>
              }
            />
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6">
              {values.map((value, index) => (
                <div
                  key={index}
                  className="np-card np-card-hover p-7 md:p-8 text-center flex flex-col items-center"
                >
                  <div className="np-medallion w-14 h-14 mb-5">
                    <value.icon className="h-5 w-5" strokeWidth={1.6} />
                  </div>
                  <h3 className="np-display text-lg md:text-xl mb-2.5">{value.title}</h3>
                  <p className="text-sm text-[#5f6b5c] leading-relaxed">
                    {value.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Timeline */}
        <section className="np-surface-dark np-on-dark np-grain py-16 md:py-24 px-4 sm:px-6 overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[500px] rounded-full bg-[#e2c47a]/10 blur-3xl"
          />
          <div className="relative container mx-auto max-w-4xl">
            <SectionHeading
              eyebrow="Since 2024"
              title={
                <>
                  Our Journey <em>So Far</em>
                </>
              }
            />

            <div className="relative">
              <div
                aria-hidden="true"
                className="absolute left-7 top-2 bottom-2 w-px bg-gradient-to-b from-[#e2c47a]/0 via-[#e2c47a]/40 to-[#e2c47a]/0 hidden sm:block"
              />
              <motion.ol
                className="relative space-y-6 md:space-y-8"
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, amount: 0.2 }}
                variants={{
                  hidden: {},
                  show: { transition: { staggerChildren: 0.2 } },
                }}
              >
                {timeline.map((item, index) => (
                  <motion.li
                    key={index}
                    className="relative flex gap-5 md:gap-7 items-start"
                    variants={{
                      hidden: { opacity: 0, y: 30 },
                      show: {
                        opacity: 1,
                        y: 0,
                        transition: { duration: 0.5, ease: "easeOut" },
                      },
                    }}
                  >
                    <div className="relative z-10 shrink-0 hidden sm:block">
                      <div className="np-medallion np-medallion--dark w-14 h-14 bg-[#12201a]">
                        <Clock className="h-5 w-5" strokeWidth={1.6} />
                      </div>
                    </div>

                    <div className="np-glass flex-1 p-6 md:p-7">
                      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 mb-2">
                        <span className="np-numeral text-2xl md:text-3xl">{item.year}</span>
                        <h3 className="np-display text-lg md:text-xl">{item.title}</h3>
                      </div>
                      <p className="text-sm text-[#e9e1cc]/70 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </motion.li>
                ))}
              </motion.ol>
            </div>
          </div>
        </section>

        <div className="np-surface py-16 md:py-24 px-4 sm:px-6">
          <div className="container mx-auto max-w-6xl space-y-8 md:space-y-10">
            {/* Origin Section */}
            <section className="np-card p-7 md:p-12">
              <div className="grid lg:grid-cols-2 gap-10 items-center">
                <div>
                  <div className="np-eyebrow np-eyebrow--left">The land</div>
                  <h2 className="np-display text-2xl md:text-4xl mb-7">
                    Origin: <em>Morena, M.P.</em>
                  </h2>
                  <ul className="space-y-4">
                    {[
                      { icon: MapPin, text: "Sourced from Village Esah, Morena (Chambal)" },
                      { icon: Leaf, text: "Known for pristine soil and natural farming" },
                      { icon: Heart, text: "Cruelty-free, free-grazing livestock" },
                      { icon: Award, text: "Traditional Bilona Method used" },
                    ].map((item, idx) => (
                      <li key={idx} className="flex items-center gap-4">
                        <div className="np-medallion w-10 h-10">
                          <item.icon className="h-4 w-4" strokeWidth={1.7} />
                        </div>
                        <span className="text-[15px] text-[#1b261b]">{item.text}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-4 lg:border-l lg:border-[#b8913a]/20 lg:pl-10">
                  <p className="text-[15px] md:text-base text-[#526050] leading-relaxed">
                    The Chambal region in Madhya Pradesh is legendary for its raw,
                    unpolluted environment. In Village Esah, we found a community
                    that still respects the rhythm of nature.
                  </p>
                  <p className="text-[15px] md:text-base text-[#526050] leading-relaxed">
                    We are proud to bring the produce of this land to the world.
                    While we start with our signature Ghee, we are committed to
                    expanding our range to include other authentic food products
                    from this rich soil.
                  </p>
                </div>
              </div>
            </section>

            {/* Our name — visible, on this page only. Helps people (and search
                engines) connect common misspellings to the brand. Do not copy this
                list into the footer or other pages: repeated keyword lists read as
                spam to Google. */}
            <section aria-labelledby="our-name" className="np-panel p-7 md:p-10">
              <div className="np-eyebrow np-eyebrow--left">नवप्रणा</div>
              <h2 id="our-name" className="np-display text-2xl md:text-3xl mb-4">
                How to spell NavPrana
              </h2>
              <p className="text-[15px] text-[#526050] leading-relaxed mb-3">
                Our name is <strong className="text-[#1b261b]">NavPrana</strong>{" "}
                (नवप्रणा) — <em>Nav</em> means new and <em>Prana</em> means life
                force. It is often written as two words, Nav Prana, and our website
                is <strong className="text-[#1b261b]">navprana.com</strong>.
              </p>
              <p className="text-[15px] text-[#526050] leading-relaxed mb-5">
                If you were looking for us under a slightly different spelling,
                you are in the right place. People also search for us as:
              </p>
              <ul className="flex flex-wrap gap-2" aria-label="Other spellings of NavPrana">
                {[
                  "Nav Prana",
                  "Navparana",
                  "Naprana",
                  "Navarana",
                  "Navpran",
                  "Navprna",
                  "Navpraana",
                  "Nabprana",
                  "नवप्राण",
                  "नवप्रणा घी",
                ].map((spelling) => (
                  <li key={spelling} className="np-chip normal-case tracking-[0.04em]">
                    {spelling}
                  </li>
                ))}
              </ul>
            </section>

            {/* CTA */}
            <CtaBand
              eyebrow="From Chambal to your kitchen"
              title={
                <>
                  Taste the Purity of <em>Chambal</em>
                </>
              }
              lead="Experience the first offering from NavPrana Organics. Try our premium Ghee today."
            >
              <Link href="/products" className="np-btn-gold">
                Shop Our Products
                <ArrowRight size={15} />
              </Link>
              <Link href="/contact" className="np-btn-outline">
                Contact Us
              </Link>
            </CtaBand>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Page;
