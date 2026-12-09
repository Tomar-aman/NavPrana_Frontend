"use client";
import {
  Mail,
  Phone,
  MapPin,
  Facebook,
  Instagram,
  Twitter,
  Youtube,
  ArrowRight,
  Leaf,
} from "lucide-react";
import LogoImage from "@/assets/logo-ghee.svg";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getSocialMediaLinks } from "@/services/contact/get-social-media-links";
import { generateSlug } from "@/utils/slug";
import { toast } from "sonner";
import { subscribeNewsletter } from "@/services/contact/subscribe";
import NavPranaLoader from "./NavPranaLoader";

const SOCIAL_ICON_MAP = {
  facebook: Facebook,
  instagram: Instagram,
  twitter: Twitter,
  youtube: Youtube,
};

const Footer = ({ products = [] }) => {
  const [socialLinks, setSocialLinks] = useState([]);
  const [subscribeEmail, setSubscribeEmail] = useState("");
  const [subscribing, setSubscribing] = useState(false);

  useEffect(() => {
    const fetchLinks = async () => {
      const links = await getSocialMediaLinks();
      setSocialLinks(links);
    };
    fetchLinks();
  }, []);

  const quickLinks = [
    { label: "Home", path: "/" },
    { label: "Buy Ghee Online", path: "/products" },
    { label: "Buy Bilona Ghee", path: "/bilona-ghee" },
    { label: "Buy A2 Desi Cow Ghee", path: "/a2-desi-cow-ghee" },
    { label: "Ghee Benefits", path: "/health-benefits" },
    { label: "Blog", path: "/blog" },
    { label: "About Us", path: "/about" },
    { label: "Contact", path: "/contact" },
    { label: "FAQ", path: "/faq" },
  ];

  // Individual product links, site-wide. The homepage and /products grids used
  // to navigate with onClick on a <div>, so Googlebot had no crawlable path to
  // any product page at all. Built from the real catalogue passed down by the
  // root layout so the slugs can never drift out of date.
  const productLinks = products.map((p) => ({
    label: p.name,
    path: `/products/${generateSlug(p.name)}`,
  }));

  const legalLinks = [
    { label: "Privacy Policy", path: "/privacy-policy" },
    { label: "Terms of Service", path: "/terms-of-service" },
    { label: "Shipping Policy", path: "/shipping-policy" },
    { label: "Return & Refund Policy", path: "/refund-policy" },
  ];

  return (
    <footer className="np-footer-wave np-surface-dark np-on-dark np-grain relative overflow-hidden overflow-x-clip text-[#f3ecdd] md:px-15">
      {/* gold hairline + soft halo where the page meets the footer */}
      {/* gold line tracing the wave */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 180"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 top-0 w-full h-[40px] md:h-[70px] z-[1]"
      >
        <defs>
          <linearGradient id="np-wave-gold" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#b8913a" stopOpacity="0.2" />
            <stop offset="0.5" stopColor="#f0d790" stopOpacity="0.9" />
            <stop offset="1" stopColor="#b8913a" stopOpacity="0.2" />
          </linearGradient>
        </defs>
        <path
          d="M0 1 C150 1 250 171 400 171 C540 171 600 1 720 1 C840 1 900 171 1040 171 C1190 171 1290 1 1440 1"
          fill="none"
          stroke="url(#np-wave-gold)"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {/* gold motes drifting up through the footer */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {[
          [6, 4, 14, 0], [14, 3, 17, 5], [23, 5, 12, 2], [33, 3, 16, 8], [42, 4, 13, 3],
          [51, 3, 18, 10], [60, 5, 12, 6], [69, 3, 15, 1], [78, 4, 17, 9], [86, 3, 13, 4], [94, 5, 16, 7],
        ].map(([left, size, dur, delay], i) => (
          <span
            key={i}
            className="np-mote"
            style={{ left: `${left}%`, width: size, height: size, animationDuration: `${dur}s`, animationDelay: `-${delay}s` }}
          />
        ))}
      </div>

      {/* outlined wordmark: centred behind the content, very faint */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 flex items-center justify-center overflow-hidden"
      >
        <span
          className="whitespace-nowrap font-bold leading-none tracking-[-0.04em] text-[17vw]"
          style={{ color: "transparent", WebkitTextStroke: "1px rgba(226,196,122,0.075)" }}
        >
          NAVPRANA
        </span>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[420px] rounded-full bg-[#e2c47a]/8 blur-3xl"
      />
      {/* Main Content */}
      <div className="relative container mx-auto px-4 pt-16 pb-6 md:pt-[4.5rem] md:pb-8">
        {/* Brand band: emblem, line, ornament, and the four facts that matter */}
        <div className="flex flex-col items-center text-center mb-8 md:mb-10">
          <span className="np-emblem-pulse relative inline-flex w-16 h-16 rounded-full p-[3px] bg-gradient-to-br from-[#fbe9b4] via-[#d9b25a] to-[#8a6420] shadow-[0_16px_40px_-14px_rgba(226,196,122,0.5)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/android-chrome-192x192.png" alt="" className="w-full h-full rounded-full bg-[#0c1710]" />
          </span>
          <p className="np-display text-xl sm:text-2xl md:text-[1.7rem] mt-5 max-w-3xl">
            Pure A2 bilona ghee, from the <em>Chambal valley</em>
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-12 gap-8 md:gap-8">
          {/* Brand Section — 4 cols */}
          <div className="lg:col-span-3 space-y-6">
            <Link href="/">
              <Image
                className="w-40 h-15 -mt-2"
                alt="NavPrana Organics"
                src={LogoImage}
                width={160}
                height={60}
              />
            </Link>
            <p className="text-base text-[#e9e1cc]/65 leading-relaxed max-w-xs">
              Pure A2 bilona ghee from the Chambal valley — 100% pure desi ghee made
              using traditional Bilona methods passed down through generations. Buy ghee online from NavPrana.
            </p>

            {/* Social Icons */}
            <div className="flex gap-2 pt-1">
              {socialLinks.length > 0
                ? socialLinks.map((item) => {
                    const Icon =
                      SOCIAL_ICON_MAP[item.platform_name.toLowerCase()];
                    return (
                      <a
                        key={item.id}
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-10 h-10 rounded-full ring-1 ring-[#e2c47a]/30 flex items-center justify-center text-[#e2c47a] hover:bg-[#e2c47a] hover:text-[#12201a] hover:ring-[#e2c47a] transition-all duration-300"
                        aria-label={item.platform_name}
                      >
                        {Icon ? <Icon size={16} /> : null}
                      </a>
                    );
                  })
                : [Facebook, Instagram, Twitter, Youtube].map((Icon, idx) => (
                    <span
                      key={idx}
                      className="w-10 h-10 rounded-full ring-1 ring-[#e2c47a]/15 flex items-center justify-center text-[#e2c47a]/30"
                    >
                      <Icon size={16} />
                    </span>
                  ))}
            </div>
          </div>

          {/* Quick Links — 3 cols, links in two columns so nine of them do
              not stretch the footer */}
          <div className="lg:col-span-3">
            <h4 className="text-sm font-semibold uppercase tracking-[0.24em] text-[#e2c47a] mb-5">
              Quick Links
            </h4>
            <div className="grid grid-cols-2 gap-x-6 gap-y-2.5">
              {quickLinks.map((link, idx) => (
                <Link
                  key={idx}
                  href={link.path}
                  className="block text-base text-[#e9e1cc]/70 hover:text-[#f0d790] transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Contact — 3 cols */}
          <div className="lg:col-span-3">
            <h4 className="text-sm font-semibold uppercase tracking-[0.24em] text-[#e2c47a] mb-5">
              Contact Us
            </h4>
            <div className="space-y-3.5">
              <a
                href="tel:+917509531811"
                className="flex items-center gap-3 group"
              >
                <div className="np-medallion np-medallion--dark w-9 h-9 transition group-hover:ring-[#e2c47a]">
                  <Phone size={14} />
                </div>
                <span className="text-base text-[#e9e1cc]/75 group-hover:text-[#f0d790] transition-colors">
                  +91 7509531811
                </span>
              </a>
              <a
                href="mailto:support@navprana.com"
                className="flex items-center gap-3 group"
              >
                <div className="np-medallion np-medallion--dark w-9 h-9 transition group-hover:ring-[#e2c47a]">
                  <Mail size={14} />
                </div>
                <span className="text-base text-[#e9e1cc]/75 group-hover:text-[#f0d790] transition-colors">
                  support@navprana.com
                </span>
              </a>
              <div className="flex items-start gap-3">
                <div className="np-medallion np-medallion--dark w-9 h-9 mt-0.5">
                  <MapPin size={14} />
                </div>
                <span className="text-base text-[#e9e1cc]/65 leading-relaxed">
                  L-232, Old H.B Colony,
                  <br />
                  Morena, Madhya Pradesh,
                  <br />
                  India 476001
                </span>
              </div>
            </div>
          </div>

          {/* Newsletter — 3 cols */}
          <div className="lg:col-span-3 rounded-[1.5rem] border border-[#e2c47a]/25 bg-white/[0.03] p-6 shadow-[inset_0_1px_0_rgba(255,244,214,0.08)]">
            <h4 className="text-sm font-semibold uppercase tracking-[0.24em] text-[#e2c47a] mb-5">
              Stay Updated
            </h4>
            <p className="text-base text-[#e9e1cc]/65 mb-4">
              Subscribe for exclusive offers, health tips & recipes.
            </p>
            <div className="space-y-2.5">
              <div className="relative">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!subscribeEmail.trim()) {
                      toast.error("Please enter your email address");
                      return;
                    }
                    setSubscribing(true);
                    try {
                      await subscribeNewsletter(subscribeEmail.trim());
                      toast.success("Subscribed successfully! 🎉");
                      setSubscribeEmail("");
                    } catch (err) {
                      toast.error(
                        err.response?.data?.email?.[0] ||
                          err.response?.data?.message ||
                          "Failed to subscribe. Please try again.",
                      );
                    } finally {
                      setSubscribing(false);
                    }
                  }}
                  className="flex gap-2 max-w-sm mx-auto"
                >
                  <label htmlFor="footer-newsletter-email" className="sr-only">
                    Email address
                  </label>
                  <input
                    id="footer-newsletter-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="Your email address"
                    className="w-full pl-5 pr-14 py-3.5 rounded-full bg-white/[0.04] border border-[#e2c47a]/25 text-base text-[#f7f0de] placeholder:text-[#e9e1cc]/40 outline-none focus:border-[#e2c47a] focus:ring-2 focus:ring-[#e2c47a]/20 transition"
                    value={subscribeEmail}
                    onChange={(e) => setSubscribeEmail(e.target.value)}
                  />
                  <button
                    type="submit"
                    disabled={subscribing}
                    aria-label="Subscribe to the NavPrana newsletter"
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-gradient-to-br from-[#f0d790] via-[#c9a148] to-[#a7822f] flex items-center justify-center hover:brightness-110 transition cursor-pointer disabled:opacity-50"
                  >
                    <ArrowRight size={15} className="text-[#12201a]" />
                  </button>
                  {subscribing && <NavPranaLoader />}
                </form>
              </div>
              <p className="text-[13px] text-[#e9e1cc]/40">
                We respect your privacy. Unsubscribe anytime.
              </p>
            </div>
          </div>
        </div>

        {/* Shop — real crawlable links to every product, on every page. Hidden
            from view (sr-only) but still in the page; they show if a keyboard
            user tabs into them. */}
        {productLinks.length > 0 && (
          <nav
            aria-label="Shop our ghee"
            className="sr-only focus-within:not-sr-only focus-within:mt-8 focus-within:pt-6 focus-within:border-t focus-within:border-[#e2c47a]/15"
          >
            <h4 className="text-sm font-semibold uppercase tracking-[0.24em] text-[#e2c47a] mb-4">
              Shop Our Ghee
            </h4>
            <ul className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-2.5">
              {productLinks.map((link) => (
                <li key={link.path}>
                  <Link
                    href={link.path}
                    className="text-base text-[#e9e1cc]/70 hover:text-[#f0d790] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>

      {/* Bottom Bar */}
      <div className="relative border-t border-[#e2c47a]/15">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-3">
            <p className="text-[13px] tracking-wide text-[#e9e1cc]/45">
              © {new Date().getFullYear()} NavPrana Organics. All rights
              reserved. Hand-churned in the Chambal valley.
            </p>

            <div className="flex flex-wrap justify-center items-center gap-x-5 gap-y-2">
              {legalLinks.map((link, idx) => (
                <Link
                  key={idx}
                  href={link.path}
                  className="text-[13px] tracking-wide text-[#e9e1cc]/45 hover:text-[#f0d790] transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
