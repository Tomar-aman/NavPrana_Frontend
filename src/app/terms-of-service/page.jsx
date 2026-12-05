import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import PageHero from "../../../components/premium/PageHero";

export const metadata = {
  title: "Terms of Service",
  description:
    "Read the NavPrana Organics terms of service. Understand the terms and conditions for using our website and purchasing our desi ghee products.",
  openGraph: {
    title: "Terms of Service | NavPrana Organics",
    description:
      "Terms and conditions for using NavPrana Organics website and purchasing our products.",
    url: "/terms-of-service",
  },
  alternates: {
    canonical: "/terms-of-service",
  },
};

const Page = () => {
  return (
    <div className="np-page">
      <PageHero
        tone="light"
        size="sm"
        eyebrow="The fine print"
        title={
          <>
            Terms of <em>Service</em>
          </>
        }
      >
        <p className="np-chip">
          Last updated: January 26, 2026
        </p>
      </PageHero>

      <main className="np-surface px-4 sm:px-6 py-14 md:py-20">
        <div className="max-w-3xl mx-auto">
          <div className="np-card px-5 py-9 sm:px-10 sm:py-12 md:px-14 md:py-14">
            <div className="np-prose divide-y divide-[#b8913a]/15 [&>section]:py-10 [&>section:first-child]:pt-0 [&>section:last-child]:pb-0 [&>section>*:last-child]:mb-0">
              <section>
                <h2>Agreement to Terms</h2>
                <p>
                  By accessing and using the NavPrana Organics website, you
                  accept and agree to be bound by the terms and provision of
                  this agreement. If you do not agree to abide by the above,
                  please do not use this service.
                </p>
              </section>

              <section>
                <h2>Use License</h2>
                <p>
                  Permission is granted to temporarily download one copy of the
                  materials on NavPrana Organics's website for personal,
                  non-commercial transitory viewing only. This is the grant of a
                  license, not a transfer of title, and under this license you
                  may not:
                </p>
                <ul>
                  <li>modify or copy the materials</li>
                  <li>
                    use the materials for any commercial purpose or for any
                    public display
                  </li>
                  <li>
                    attempt to reverse engineer any software contained on the
                    website
                  </li>
                  <li>
                    remove any copyright or other proprietary notations from the
                    materials
                  </li>
                </ul>
                <p>
                  This license shall automatically terminate if you violate any
                  of these restrictions and may be terminated by NavPrana
                  Organics at any time.
                </p>
              </section>

              <section>
                <h2>Product Information</h2>
                <p>
                  We strive to provide accurate product information, including:
                </p>
                <ul>
                  <li>Product descriptions and ingredients</li>
                  <li>Pricing and availability</li>
                  <li>Nutritional information</li>
                  <li>Storage and usage instructions</li>
                </ul>
                <p>
                  However, we do not warrant that product descriptions or other
                  content is accurate, complete, reliable, current, or
                  error-free.
                </p>
              </section>

              <section>
                <h2>Orders and Payment</h2>
                <h3>Order Acceptance</h3>
                <p>
                  All orders are subject to acceptance and availability. We
                  reserve the right to refuse or cancel any order for any
                  reason, including but not limited to product availability,
                  errors in pricing, or suspected fraud.
                </p>

                <h3>Pricing</h3>
                <ul>
                  <li>All prices are displayed in Indian Rupees (INR)</li>
                  <li>Prices are subject to change without notice</li>
                  <li>Shipping charges and taxes will be added at checkout</li>
                  <li>We reserve the right to correct pricing errors</li>
                </ul>
              </section>

              <section>
                <h2>
                  Shipping and Delivery
                </h2>
                <p>
                  We ship nationwide across India. Delivery terms include:
                </p>
                <ul>
                  <li>Processing time: 1-2 business days</li>
                  <li>
                    Shipping time: 2-7 business days depending on location
                  </li>
                  <li>Special packaging for temperature-sensitive products</li>
                  <li>Tracking information provided for all orders</li>
                </ul>
                <p>
                  Risk of loss and title for products pass to you upon delivery
                  to the carrier.
                </p>
              </section>

              <section>
                <h2>Returns and Refunds</h2>
                <h3>Return Policy</h3>
                <p>
                  We want you to be completely satisfied with your purchase. Our
                  return policy includes:
                </p>
                <ul>
                  <li>7-day return window from delivery date</li>
                  <li>Products must be unopened and in original packaging</li>
                  <li>
                    Return shipping costs are the responsibility of the customer
                  </li>
                  <li>Refunds processed within 5-7 business days</li>
                </ul>

                <h3>
                  Quality Guarantee
                </h3>
                <p>
                  If you receive a damaged or defective product, we will replace
                  it at no charge or provide a full refund. Please contact us
                  within 48 hours of delivery for quality issues.
                </p>
              </section>

              <section>
                <h2>User Accounts</h2>
                <p>
                  When you create an account with us, you must provide accurate
                  and complete information. You are responsible for:
                </p>
                <ul>
                  <li>
                    Maintaining the confidentiality of your account and password
                  </li>
                  <li>All activities that occur under your account</li>
                  <li>Notifying us immediately of any unauthorized use</li>
                  <li>Providing accurate and up-to-date information</li>
                </ul>
              </section>

              <section>
                <h2>Prohibited Uses</h2>
                <p>
                  You may not use our website for any unlawful purpose or to
                  solicit others to perform unlawful acts. You may not violate
                  any local, state, national, or international laws or
                  regulations.
                </p>
                <p>
                  Prohibited activities include but are not limited to: fraud,
                  harassment, intellectual property infringement, and
                  distribution of harmful content.
                </p>
              </section>

              <section>
                <h2>Disclaimer</h2>
                <p>
                  The materials on NavPrana Organics's website are provided on
                  an 'as is' basis. NavPrana Organics makes no warranties,
                  expressed or implied, and hereby disclaims and negates all
                  other warranties including without limitation, implied
                  warranties or conditions of merchantability, fitness for a
                  particular purpose, or non-infringement of intellectual
                  property or other violation of rights.
                </p>
              </section>

              <section>
                <h2>Limitations</h2>
                <p>
                  In no event shall NavPrana Organics or its suppliers be liable
                  for any damages (including, without limitation, damages for
                  loss of data or profit, or due to business interruption)
                  arising out of the use or inability to use the materials on
                  NavPrana Organics's website, even if NavPrana Organics or its
                  authorized representative has been notified orally or in
                  writing of the possibility of such damage.
                </p>
              </section>

              <section>
                <h2>Governing Law</h2>
                <p>
                  These terms and conditions are governed by and construed in
                  accordance with the laws of India. Any disputes relating to
                  these terms shall be subject to the exclusive jurisdiction of
                  the courts of Rajasthan, India.
                </p>
              </section>

              <section>
                <h2>Changes to Terms</h2>
                <p>
                  We reserve the right to revise these terms of service at any
                  time without notice. By using this website, you are agreeing
                  to be bound by the then current version of these terms of
                  service.
                </p>
              </section>

              {/* <section>
                <h2 className="text-2xl font-bold mb-4">Contact Information</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  If you have any questions about these Terms of Service, please
                  contact us:
                </p>
                <div className="bg-background/50 rounded-lg p-4 space-y-2">
                  <p>
                    <strong>Email:</strong> legal@navpranaorganics.com
                  </p>
                  <p>
                    <strong>Phone:</strong> +91 7509531811
                  </p>
                  <p>
                    <strong>Address:</strong> Village Khemka, Tehsil Bari,
                    District Dholpur, Rajasthan 328021
                  </p>
                </div>
              </section> */}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Page;
