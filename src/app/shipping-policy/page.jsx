import {
  ArrowLeft,
  Truck,
  Package,
  Clock,
  MapPin,
  Shield,
  Phone,
} from "lucide-react";
import Link from "next/link";
import { fetchPricingServer } from "@/lib/pricing";
import PageHero from "../../../components/premium/PageHero";
import SectionHeading from "../../../components/premium/SectionHeading";

export const metadata = {
  title: "Shipping Policy — Fast & Secure Delivery Across India",
  description:
    "Learn about NavPrana Organics shipping policy. We deliver pure desi ghee across India with temperature-controlled packaging, free shipping available on qualifying orders.",
  // No `keywords` field — Google has ignored <meta name="keywords">
  // since 2009. Target terms belong in visible headings and body copy.
  openGraph: {
    title: "Shipping Policy | NavPrana Organics",
    description:
      "Fast and secure delivery of pure desi ghee across India. Temperature-controlled packaging ensures freshness.",
    url: "/shipping-policy",
  },
  alternates: {
    canonical: "/shipping-policy",
  },
};

const Page = async () => {
  // Quoted from Pricing Settings rather than written into the copy: this page
  // promises a threshold that checkout then has to honour, and the two used to
  // be able to disagree.
  const pricing = await fetchPricingServer();
  const freeAbove = `Free shipping on orders above ₹${pricing.free_shipping_threshold}`;

  const shippingZones = [
    {
      zone: "Metro Cities",
      cities: "Delhi, Mumbai, Bangalore, Chennai, Kolkata, Hyderabad",
      duration: "2-3 business days",
      charges: freeAbove,
    },
    {
      zone: "Tier 1 Cities",
      cities: "Pune, Ahmedabad, Jaipur, Lucknow, Kanpur, Nagpur",
      duration: "3-4 business days",
      charges: freeAbove,
    },
    {
      zone: "Tier 2 Cities",
      cities: "Agra, Varanasi, Meerut, Nashik, Faridabad",
      duration: "4-5 business days",
      charges: freeAbove,
    },
    {
      zone: "Remote Areas",
      cities: "Hill stations, remote villages, islands",
      duration: "5-7 business days",
      charges: "Additional charges may apply",
    },
  ];

  const packagingFeatures = [
    {
      icon: Package,
      title: "Temperature Control",
      description:
        "Special insulated packaging to maintain product quality during transit",
    },
    {
      icon: Shield,
      title: "Secure Packaging",
      description:
        "Multiple layers of protection to prevent damage and contamination",
    },
    {
      icon: Truck,
      title: "Trusted Carriers",
      description:
        "Partnership with reliable logistics providers for safe delivery",
    },
  ];

  return (
    <div className="np-page">
      {/* Hero Section */}
      <PageHero
        tone="light"
        size="sm"
        eyebrow="Shipping Policy"
        title={
          <>
            Fast &amp; <em>Secure Delivery</em>
          </>
        }
        lead={
          <>
            We ensure your premium desi ghee reaches you fresh and safe with
            our reliable shipping services across India.
          </>
        }
      />

      <main className="np-surface px-4 sm:px-6 py-14 md:py-20">
        <div className="container mx-auto max-w-6xl space-y-16 md:space-y-24">
          {/* Shipping Zones */}
          <section>
            <SectionHeading
              as="h3"
              eyebrow="Across India"
              title={
                <>
                  Delivery Timeline &amp; <em>Charges</em>
                </>
              }
            />
            <div className="grid md:grid-cols-2 gap-5 md:gap-6">
              {shippingZones.map((zone, index) => (
                <div
                  key={index}
                  className="np-card np-card-hover p-6 md:p-8"
                >
                  <div className="flex items-center gap-3.5 mb-5">
                    <div className="np-medallion w-11 h-11">
                      <MapPin className="h-[18px] w-[18px]" strokeWidth={1.7} />
                    </div>
                    <h4 className="np-display text-lg md:text-xl">{zone.zone}</h4>
                  </div>
                  <div className="space-y-5">
                    <div>
                      <p className="np-label mb-1.5">Coverage:</p>
                      <p className="text-sm text-[#5f6b5c] leading-relaxed">
                        {zone.cities}
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-4 pt-5 border-t border-[#b8913a]/15">
                      <div>
                        <p className="np-label mb-1.5">
                          Delivery Time:
                        </p>
                        <p className="text-sm text-[#1b4d23] font-semibold">
                          {zone.duration}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="np-label mb-1.5">Shipping:</p>
                        <p className="text-sm text-[#8a6820] font-medium">{zone.charges}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Packaging Features */}
          <section>
            <SectionHeading
              as="h3"
              eyebrow="Packed with care"
              title={
                <>
                  Our Packaging <em>Promise</em>
                </>
              }
            />
            <div className="grid md:grid-cols-3 gap-5 md:gap-6">
              {packagingFeatures.map((feature, index) => (
                <div
                  key={index}
                  className="np-card np-card-hover text-center flex flex-col items-center p-7 md:p-8"
                >
                  <div className="np-medallion w-14 h-14 mb-5">
                    <feature.icon className="h-5 w-5" strokeWidth={1.6} />
                  </div>
                  <h4 className="np-display text-lg md:text-xl mb-2.5">{feature.title}</h4>
                  <p className="text-sm text-[#5f6b5c] leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Shipping Process */}
          <section className="np-surface-dark np-on-dark np-grain relative overflow-hidden rounded-[2rem] px-6 py-14 md:px-12 md:py-20">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[700px] h-[380px] rounded-full bg-[#e2c47a]/12 blur-3xl"
            />
            <div className="relative">
              <SectionHeading
                as="h3"
                eyebrow="Dairy to doorstep"
                title={
                  <>
                    How We Ship <em>Your Order</em>
                  </>
                }
              />
              <div className="relative grid sm:grid-cols-2 md:grid-cols-4 gap-10 md:gap-8">
                <div
                  aria-hidden="true"
                  className="hidden md:block absolute top-8 left-[12.5%] right-[12.5%] h-px bg-gradient-to-r from-[#e2c47a]/0 via-[#e2c47a]/40 to-[#e2c47a]/0"
                />
                {[
                  "Order Processing",
                  "Quality Check",
                  "Secure Packaging",
                  "Delivery",
                ].map((step, index) => (
                  <div key={index} className="relative text-center">
                    <div className="np-medallion np-medallion--dark w-16 h-16 mx-auto mb-5 bg-[#12201a]">
                      <span className="np-numeral text-2xl">
                        {index + 1}
                      </span>
                    </div>
                    <h4 className="np-display text-lg md:text-xl mb-2">{step}</h4>
                    <p className="text-sm text-[#e9e1cc]/70 leading-relaxed max-w-[15rem] mx-auto">
                      {index === 0 &&
                        "Orders are processed within 24 hours of confirmation"}
                      {index === 1 &&
                        "Each product undergoes quality inspection before packaging"}
                      {index === 2 &&
                        "Temperature-controlled packaging ensures freshness"}
                      {index === 3 &&
                        "Real-time tracking until safe delivery to your doorstep"}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Terms & Tracking */}
          <section className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-start">
            <div className="np-card p-7 md:p-10">
              <div className="np-eyebrow np-eyebrow--left">Before it ships</div>
              <h3 className="np-display text-2xl md:text-3xl mb-6">
                Shipping Terms &amp; Conditions
              </h3>
              <ul className="space-y-3 text-[15px] text-[#4a5848] leading-relaxed [&>li]:relative [&>li]:pl-6 [&>li]:before:absolute [&>li]:before:left-1 [&>li]:before:top-[0.6em] [&>li]:before:h-1.5 [&>li]:before:w-1.5 [&>li]:before:rotate-45 [&>li]:before:bg-[#b8913a] [&>li]:before:content-['']">
                <li>Orders placed before 2 PM are processed the same day</li>
                <li>
                  Orders placed after 2 PM are processed the next business day
                </li>
                <li>No processing on Sundays and national holidays</li>
                <li>Custom orders may take 2-3 additional days</li>
              </ul>
            </div>
            <div className="np-panel p-7 md:p-10 space-y-5">
              <div className="flex items-center gap-3.5">
                <div className="np-medallion w-11 h-11">
                  <Clock className="h-[18px] w-[18px]" strokeWidth={1.7} />
                </div>
                <span className="font-semibold text-[#1b261b]">
                  Real-time tracking available
                </span>
              </div>
              <p className="text-[15px] text-[#526050] leading-relaxed">
                Once your order is shipped, you'll receive a tracking number via
                SMS and email.
              </p>
              <div className="flex items-center gap-3 pt-5 border-t border-[#b8913a]/20 text-sm text-[#1b261b]">
                <Phone className="h-4 w-4 text-[#8a6820]" strokeWidth={1.8} />
                <span>Call us at +91 7509531811</span>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};

export default Page;
