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
    <footer className="np-surface-dark np-on-dark np-grain relative overflow-hidden text-[#f3ecdd] md:px-15">
      {/* gold hairline + soft halo where the page meets the footer */}
      <div aria-hidden="true" className="np-rule absolute inset-x-0 top-0" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[420px] rounded-full bg-[#e2c47a]/8 blur-3xl"
      />
      {/* Main Content */}
      <div className="relative container mx-auto px-4 pt-14 pb-10 md:pt-20 md:pb-12">
        <div className="grid md:grid-cols-2 lg:grid-cols-12 gap-10 md:gap-10">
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
            <p className="text-sm text-[#e9e1cc]/65 leading-relaxed max-w-xs">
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
            <h4 className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#e2c47a] mb-5">
              Quick Links
            </h4>
            <div className="grid grid-cols-2 gap-x-6 gap-y-2.5">
              {quickLinks.map((link, idx) => (
                <Link
                  key={idx}
                  href={link.path}
                  className="block text-sm text-[#e9e1cc]/70 hover:text-[#f0d790] transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Contact — 3 cols */}
          <div className="lg:col-span-3">
            <h4 className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#e2c47a] mb-5">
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
                <span className="text-sm text-[#e9e1cc]/75 group-hover:text-[#f0d790] transition-colors">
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
                <span className="text-sm text-[#e9e1cc]/75 group-hover:text-[#f0d790] transition-colors">
                  support@navprana.com
                </span>
              </a>
              <div className="flex items-start gap-3">
                <div className="np-medallion np-medallion--dark w-9 h-9 mt-0.5">
                  <MapPin size={14} />
                </div>
                <span className="text-sm text-[#e9e1cc]/65 leading-relaxed">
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
          <div className="lg:col-span-3">
            <h4 className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#e2c47a] mb-5">
              Stay Updated
            </h4>
            <p className="text-sm text-[#e9e1cc]/65 mb-4">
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
                    className="w-full pl-5 pr-14 py-3.5 rounded-full bg-white/[0.04] border border-[#e2c47a]/25 text-sm text-[#f7f0de] placeholder:text-[#e9e1cc]/40 outline-none focus:border-[#e2c47a] focus:ring-2 focus:ring-[#e2c47a]/20 transition"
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
              <p className="text-[11px] text-[#e9e1cc]/40">
                We respect your privacy. Unsubscribe anytime.
              </p>
            </div>
          </div>
        </div>

        {/* Shop — real crawlable links to every product, on every page */}
        {productLinks.length > 0 && (
          <nav
            aria-label="Shop our ghee"
            className="mt-12 pt-8 border-t border-[#e2c47a]/15"
          >
            <h4 className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#e2c47a] mb-5">
              Shop Our Ghee
            </h4>
            <ul className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-2.5">
              {productLinks.map((link) => (
                <li key={link.path}>
                  <Link
                    href={link.path}
                    className="text-sm text-[#e9e1cc]/70 hover:text-[#f0d790] transition-colors"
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
        <div className="container mx-auto px-4 py-5">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-3">
            <p className="text-[11px] tracking-wide text-[#e9e1cc]/45">
              © {new Date().getFullYear()} NavPrana Organics. All rights
              reserved. Hand-churned in the Chambal valley.
            </p>

            <div className="flex flex-wrap justify-center items-center gap-x-5 gap-y-2">
              {legalLinks.map((link, idx) => (
                <Link
                  key={idx}
                  href={link.path}
                  className="text-[11px] tracking-wide text-[#e9e1cc]/45 hover:text-[#f0d790] transition-colors"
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
