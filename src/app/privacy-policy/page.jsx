import PageHero from "../../../components/premium/PageHero";

export const metadata = {
  title: "Privacy Policy",
  description:
    "Read the NavPrana Organics privacy policy. Learn how we collect, use, and protect your personal information when you shop for desi ghee on our website.",
  openGraph: {
    title: "Privacy Policy | NavPrana Organics",
    description:
      "NavPrana Organics privacy policy — how we handle your data securely.",
    url: "/privacy-policy",
  },
  alternates: {
    canonical: "/privacy-policy",
  },
};

const Page = () => {
  return (
    <div className="np-page">
      <PageHero
        tone="light"
        size="sm"
        eyebrow="Your privacy"
        title={
          <>
            Privacy <em>Policy</em>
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
                <h2>Introduction</h2>
                <p>
                  NavPrana Organics ("we," "our," or "us") respects your privacy
                  and is committed to protecting your personal information. This
                  Privacy Policy explains how we collect, use, disclose, and
                  safeguard your information when you visit our website or make
                  a purchase from us.
                </p>
              </section>

              <section>
                <h2>
                  Information We Collect
                </h2>
                <h3>
                  Personal Information
                </h3>
                <p>
                  We may collect personal information that you voluntarily
                  provide to us when you:
                </p>
                <ul>
                  <li>Register for an account</li>
                  <li>Make a purchase</li>
                  <li>Subscribe to our newsletter</li>
                  <li>Contact us with questions or requests</li>
                  <li>Participate in surveys or promotions</li>
                </ul>

                <h3>
                  Types of Personal Information
                </h3>
                <ul>
                  <li>Name and contact information (email, phone, address)</li>
                  <li>
                    Payment information (processed securely through third-party
                    payment processors)
                  </li>
                  <li>Order history and preferences</li>
                  <li>Communication preferences</li>
                </ul>
              </section>

              <section>
                <h2>
                  How We Use Your Information
                </h2>
                <p>
                  We use the information we collect for various purposes,
                  including:
                </p>
                <ul>
                  <li>Processing and fulfilling your orders</li>
                  <li>Providing customer service and support</li>
                  <li>Sending you updates about your orders</li>
                  <li>
                    Communicating with you about our products and services
                  </li>
                  <li>Improving our website and customer experience</li>
                  <li>Complying with legal obligations</li>
                  <li>Preventing fraud and ensuring security</li>
                </ul>
              </section>

              <section>
                <h2>Information Sharing</h2>
                <p>
                  We do not sell, trade, or rent your personal information to
                  third parties. We may share your information only in the
                  following circumstances:
                </p>
                <ul>
                  <li>
                    <strong>Service Providers:</strong> With trusted third
                    parties who assist us in operating our website and
                    conducting our business
                  </li>
                  <li>
                    <strong>Legal Requirements:</strong> When required by law or
                    to protect our rights and safety
                  </li>
                  <li>
                    <strong>Business Transfers:</strong> In connection with a
                    merger, acquisition, or sale of business assets
                  </li>
                </ul>
              </section>

              <section>
                <h2>Data Security</h2>
                <p>
                  We implement appropriate technical and organizational security
                  measures to protect your personal information against
                  unauthorized access, alteration, disclosure, or destruction.
                  However, please note that no method of transmission over the
                  internet or electronic storage is 100% secure.
                </p>
              </section>

              <section>
                <h2>
                  Cookies and Tracking
                </h2>
                <p>
                  We use cookies and similar tracking technologies to enhance
                  your browsing experience. These technologies help us:
                </p>
                <ul>
                  <li>Remember your preferences and settings</li>
                  <li>Analyze website traffic and usage patterns</li>
                  <li>Provide personalized content and advertisements</li>
                  <li>Improve our website functionality</li>
                </ul>
                <p>
                  You can control cookie settings through your browser
                  preferences.
                </p>
              </section>

              <section>
                <h2>Your Rights</h2>
                <p>
                  You have the following rights regarding your personal
                  information:
                </p>
                <ul>
                  <li>
                    <strong>Access:</strong> Request access to your personal
                    information
                  </li>
                  <li>
                    <strong>Correction:</strong> Request correction of
                    inaccurate information
                  </li>
                  <li>
                    <strong>Deletion:</strong> Request deletion of your personal
                    information
                  </li>
                  <li>
                    <strong>Portability:</strong> Request a copy of your
                    information in a portable format
                  </li>
                  <li>
                    <strong>Opt-out:</strong> Unsubscribe from marketing
                    communications
                  </li>
                </ul>
              </section>

              <section>
                <h2>Children's Privacy</h2>
                <p>
                  Our website is not intended for children under 13 years of
                  age. We do not knowingly collect personal information from
                  children under 13. If you are a parent or guardian and believe
                  your child has provided us with personal information, please
                  contact us.
                </p>
              </section>

              <section>
                <h2>
                  Changes to This Policy
                </h2>
                <p>
                  We may update this Privacy Policy from time to time. We will
                  notify you of any changes by posting the new Privacy Policy on
                  this Page and updating the "Last updated" date. Your continued
                  use of our website after any changes constitutes acceptance of
                  the new Privacy Policy.
                </p>
              </section>

              {/* <section>
                <h2 className="text-2xl font-bold mb-4">Contact Us</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  If you have any questions about this Privacy Policy or our
                  privacy practices, please contact us:
                </p>
                <div className="bg-background/50 rounded-lg p-4 space-y-2">
                  <p>
                    <strong>Email:</strong> privacy@navpranaorganics.com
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
