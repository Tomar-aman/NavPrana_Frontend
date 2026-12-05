import { RotateCcw, ShieldCheck, Clock, PackageCheck, Phone } from "lucide-react";
import Link from "next/link";
import { whatsappUrl, WHATSAPP_NUMBER } from "@/lib/whatsapp";
import PageHero from "../../../components/premium/PageHero";

// Same terms as the "Returns and Refunds" section of /terms-of-service and the
// MerchantReturnPolicy in the product JSON-LD — change all three together.
export const metadata = {
  title: "Return & Refund Policy — 7-Day Returns on Ghee",
  description:
    "NavPrana Organics return and refund policy: 7-day returns on unopened jars, free replacement or full refund for damaged or defective ghee, refunds in 5-7 business days.",
  openGraph: {
    title: "Return & Refund Policy | NavPrana Organics",
    description:
      "7-day returns on unopened jars. Damaged or defective ghee is replaced free or fully refunded.",
    url: "/refund-policy",
  },
  alternates: {
    canonical: "/refund-policy",
  },
};

const highlights = [
  {
    icon: ShieldCheck,
    title: "Damaged or defective?",
    description: "Free replacement or a full refund. Just tell us within 48 hours of delivery.",
  },
  {
    icon: RotateCcw,
    title: "7-day returns",
    description: "Return unopened jars in their original packaging within 7 days of delivery.",
  },
  {
    icon: Clock,
    title: "Refund in 5-7 days",
    description: "Refunds are processed within 5-7 business days once approved.",
  },
];

const displayPhone = `+${WHATSAPP_NUMBER.slice(0, 2)} ${WHATSAPP_NUMBER.slice(2)}`;

const Page = () => {
  return (
    <div className="np-page">
      <PageHero
        tone="light"
        size="sm"
        eyebrow="Our promise to you"
        title={
          <>
            Return &amp; <em>Refund Policy</em>
          </>
        }
        lead={
          <>
            We want you to be completely satisfied with your NavPrana ghee. If a
            jar reaches you damaged, leaking or not right, we will make it right.
          </>
        }
      />

      <main className="np-surface px-4 sm:px-6 py-14 md:py-20">
        <div className="max-w-5xl mx-auto">
          <section className="grid md:grid-cols-3 gap-5 md:gap-6 mb-14 md:mb-20">
            {highlights.map((h) => (
              <div
                key={h.title}
                className="np-card np-card-hover p-7 md:p-8 text-center flex flex-col items-center"
              >
                <div className="np-medallion w-14 h-14 mb-5">
                  <h.icon className="h-5 w-5" strokeWidth={1.6} />
                </div>
                <h2 className="np-display text-lg md:text-xl mb-2.5">{h.title}</h2>
                <p className="text-sm text-[#5f6b5c] leading-relaxed">{h.description}</p>
              </div>
            ))}
          </section>

          <div className="max-w-3xl mx-auto">
            <div className="np-prose divide-y divide-[#b8913a]/15 [&>section]:py-10 [&>section:first-child]:pt-0 [&>section>*:last-child]:mb-0">
              <section>
                <h2>Quality Guarantee</h2>
                <p>
                  If you receive a damaged or defective product, we will replace it at
                  no charge or provide a full refund. Please contact us within 48
                  hours of delivery with your order number and a photo of the jar and
                  packaging.
                </p>
              </section>

              <section>
                <h2>Returns</h2>
                <ul>
                  <li>7-day return window from the delivery date</li>
                  <li>Products must be unopened and in their original packaging</li>
                  <li>Return shipping costs are the responsibility of the customer</li>
                </ul>
              </section>

              <section>
                <h2>Refunds &amp; Cancellations</h2>
                <ul>
                  <li>Refunds are processed within 5-7 business days once approved</li>
                  <li>Cancelled prepaid orders receive a full refund</li>
                </ul>
              </section>
            </div>

            <section className="np-panel relative overflow-hidden mt-6 md:mt-8 p-7 md:p-10">
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#b8913a] to-transparent"
              />
              <h2 className="np-display text-xl md:text-2xl mb-3 flex items-center gap-3.5">
                <span className="np-medallion w-11 h-11">
                  <PackageCheck className="h-[18px] w-[18px]" strokeWidth={1.7} />
                </span>{" "}
                How to raise a return
              </h2>
              <p className="text-[15px] text-[#526050] leading-relaxed mb-6">
                Message us on WhatsApp or call with your order number.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <a
                  href={whatsappUrl("Hi NavPrana, I want to raise a return/refund for my order.\n\nOrder number: ")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-7 py-4 text-[0.74rem] font-semibold uppercase tracking-[0.18em] text-white shadow-[0_18px_36px_-18px_rgba(37,211,102,0.8)] transition-transform duration-300 hover:-translate-y-0.5"
                >
                  WhatsApp us
                </a>
                <a
                  href={`tel:+${WHATSAPP_NUMBER}`}
                  className="np-btn-outline justify-center"
                >
                  <Phone className="h-4 w-4" /> {displayPhone}
                </a>
              </div>
            </section>

            <p className="text-sm text-[#5f6b5c] leading-relaxed mt-10 text-center">
              See also our <Link href="/shipping-policy" className="font-medium text-[#1b4d23] underline decoration-[#b8913a]/60 underline-offset-[3px] transition-colors hover:text-[#8a6820] hover:decoration-current">Shipping Policy</Link> and{" "}
              <Link href="/terms-of-service" className="font-medium text-[#1b4d23] underline decoration-[#b8913a]/60 underline-offset-[3px] transition-colors hover:text-[#8a6820] hover:decoration-current">Terms of Service</Link>.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Page;
