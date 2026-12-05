"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, X } from "lucide-react";
import { generateSlug } from "@/utils/slug";
import { featuredImage } from "@/lib/site";
import { familyName } from "@/lib/variants";
import { usePricing } from "@/hooks/usePricing";
import { blogCtaCopy, savings } from "./ctaCopy";

/**
 * In-article product card, placed a couple of sections into the post.
 *
 * ShopTheGhee sits below the article, past the point most readers stop
 * scrolling, so blog traffic was rarely seeing a product at all. This puts
 * one relevant product in front of them while they are still reading.
 */
export function InlineProductCard({ product, blog, placement = "inline_card" }) {
  if (!product) return null;
  const href = `/products/${generateSlug(product.name)}`;
  const image = featuredImage(product);
  const copy = blogCtaCopy(blog);
  const save = savings(product);

  return (
    <aside
      data-cta-placement={placement}
      aria-label="Featured product"
      className="np-card relative my-10 md:my-12 flex items-center gap-4 sm:gap-5 overflow-hidden p-4 sm:p-5"
    >
      {/* gold top accent */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#b8913a] to-transparent"
      />
      {image && (
        <div className="relative w-20 h-20 shrink-0 rounded-[1rem] overflow-hidden bg-[#f7f2e7] ring-1 ring-[#b8913a]/20">
          <Image
            src={image}
            alt={`${product.name} — pure bilona ghee by NavPrana Organics`}
            fill
            sizes="80px"
            className="object-cover"
          />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8a6820] mb-1.5">
          {copy.eyebrow}
        </p>
        <p className="text-[15px] font-semibold leading-snug text-[#1b261b]">{familyName(product)}</p>
        <p className="text-xs text-[#5f6b5c] leading-relaxed mt-0.5">{copy.line}</p>
        <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-2">
          <span className="text-base font-bold tracking-tight tabular-nums text-[#1b261b]">
            ₹{Math.round(Number(product.price))}
          </span>
          {save && (
            <>
              <span className="text-xs text-[#8a7a55] line-through">₹{save.mrp}</span>
              <span className="np-badge">
                {copy.ui.save} {save.pct}%
              </span>
            </>
          )}
          <Link
            href={href}
            className="ml-auto np-btn-primary np-btn-sm"
          >
            {copy.ui.shop} <ArrowRight size={12} />
          </Link>
        </div>
      </div>
    </aside>
  );
}

const DISMISS_KEY = "navprana_blog_shopbar_dismissed";

/**
 * Slim bar pinned to the bottom of the screen once the reader is a quarter of
 * the way through the post. Hidden again when the ShopTheGhee block scrolls
 * into view (no point showing both), and dismissible for the session.
 */
export function StickyShopBar({ product, blog }) {
  const { pricing } = usePricing();
  const [pastThreshold, setPastThreshold] = useState(false);
  const [shopBlockVisible, setShopBlockVisible] = useState(false);
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    try {
      setDismissed(sessionStorage.getItem(DISMISS_KEY) === "1");
    } catch {
      setDismissed(false);
    }

    const onScroll = () => {
      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight;
      setPastThreshold(scrollable > 0 && window.scrollY / scrollable > 0.25);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    let observer;
    const shopBlock = document.getElementById("shop-the-ghee");
    if (shopBlock) {
      observer = new IntersectionObserver(([entry]) =>
        setShopBlockVisible(entry.isIntersecting),
      );
      observer.observe(shopBlock);
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      observer?.disconnect();
    };
  }, []);

  if (!product) return null;

  const dismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // storage blocked — dismissal just won't persist across posts
    }
  };

  const visible = pastThreshold && !shopBlockVisible && !dismissed;
  const href = `/products/${generateSlug(product.name)}`;

  return (
    <div
      data-cta-placement="sticky_bar"
      aria-hidden={!visible}
      className={`fixed bottom-0 left-0 right-0 z-40 bg-[linear-gradient(180deg,#13231a_0%,#0e1a13_100%)] border-t border-[#e2c47a]/30 shadow-[0_-18px_44px_-22px_rgba(18,32,26,0.65)] pb-[env(safe-area-inset-bottom)] transition-transform duration-300 ${
        visible ? "translate-y-0" : "translate-y-full"
      }`}
    >
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-2.5 sm:gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#e2c47a] truncate">{blogCtaCopy(blog).eyebrow}</p>
          <p className="text-sm font-semibold text-[#f7f0de] truncate">{familyName(product)}</p>
          <p className="text-xs text-[#e9e1cc]/70">
            ₹{Math.round(Number(product.price))}
            {savings(product) && (
              <>
                {" "}<span className="line-through text-[#e9e1cc]/50">₹{savings(product).mrp}</span>{" "}
                <span className="font-bold text-[#f0d790]">{blogCtaCopy(blog).ui.save} {savings(product).pct}%</span>
              </>
            )}
            {" "}· Free shipping above ₹{Math.round(pricing.free_shipping_threshold)}
          </p>
        </div>
        <Link
          href={href}
          tabIndex={visible ? 0 : -1}
          className="shrink-0 np-btn-gold np-btn-sm gap-2 px-4 sm:px-[1.4rem]"
        >
          {blogCtaCopy(blog).ui.shop} <ArrowRight size={14} />
        </Link>
        <button
          type="button"
          onClick={dismiss}
          tabIndex={visible ? 0 : -1}
          aria-label="Hide"
          className="shrink-0 -mr-2 p-3 rounded-full text-[#e9e1cc]/60 hover:text-[#f7f0de] hover:bg-white/5 transition-colors cursor-pointer"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
