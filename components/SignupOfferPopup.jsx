"use client";

import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useRouter, usePathname } from "next/navigation";
import { X, Gift, Sparkles, ArrowRight } from "lucide-react";

const SignupOfferPopup = () => {
  const [isVisible, setIsVisible] = useState(false);
  const { isAuthenticated } = useSelector((state) => state.auth);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Don't show if user is logged in
    if (isAuthenticated) return;

    // Only on the homepage and the blog. Everywhere else someone is looking
    // at a product or buying one, and a sign-up wall there stops cold ad
    // traffic before it reaches Add to Cart (it used to block product pages
    // and once sent shoppers from /checkout to /signup, away from the order).
    const SHOW_ON = ["/", "/blog"];
    if (!SHOW_ON.some((p) => pathname === p || (p !== "/" && pathname?.startsWith(p + "/")))) {
      setIsVisible(false);
      return;
    }

    // Don't show if user already dismissed it in this session
    const dismissed = sessionStorage.getItem("signup_popup_dismissed");
    if (dismissed) return;

    // On phones, never cover the page a visitor landed on. Google demotes
    // pages that show a full-screen popup straight after arriving from search
    // ("intrusive interstitials"), so on mobile wait for a second page view.
    try {
      const seen = JSON.parse(sessionStorage.getItem("np_pages_seen") || "[]");
      if (!seen.includes(pathname)) seen.push(pathname);
      sessionStorage.setItem("np_pages_seen", JSON.stringify(seen));
      if (window.matchMedia("(max-width: 767px)").matches && seen.length < 2) return;
    } catch {
      // Storage blocked: fall through to the timed popup.
    }

    // Show popup after 5 seconds of browsing
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, 5000);

    return () => clearTimeout(timer);
  }, [isAuthenticated, pathname]);

  const handleDismiss = () => {
    setIsVisible(false);
    sessionStorage.setItem("signup_popup_dismissed", "true");
  };

  const handleSignup = () => {
    setIsVisible(false);
    sessionStorage.setItem("signup_popup_dismissed", "true");
    router.push("/signup");
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center px-4 bg-[#12201a]/60 backdrop-blur-sm">
      <div
        className="np-surface-dark np-on-dark np-grain relative rounded-[1.75rem] ring-1 ring-[#e2c47a]/30 shadow-[0_40px_90px_-30px_rgba(0,0,0,0.65)] max-w-md w-full overflow-hidden animate-in fade-in zoom-in duration-300"
      >
        {/* gold glow + inner hairline frame */}
        <div aria-hidden="true" className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 w-[480px] h-[260px] rounded-full bg-[#e2c47a]/15 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-2.5 rounded-[1.4rem] border border-[#e2c47a]/15" />

        {/* Close button */}
        <button
          onClick={handleDismiss}
          aria-label="Close offer"
          className="absolute top-4 right-4 z-10 w-10 h-10 flex items-center justify-center rounded-full ring-1 ring-[#b8913a]/30 bg-white/5 text-[#f3e6c2]/80 hover:bg-white/10 hover:text-[#fff8e6] transition cursor-pointer"
        >
          <X size={18} />
        </button>

        {/* Top banner */}
        <div className="relative px-6 sm:px-8 pt-10 text-center">
          <div className="flex items-center justify-center gap-2.5 mb-4 text-[#e2c47a]">
            <Sparkles size={14} strokeWidth={1.6} />
            <span className="text-[0.7rem] font-semibold uppercase tracking-[0.24em]">
              Exclusive Offer
            </span>
            <Sparkles size={14} strokeWidth={1.6} />
          </div>
          <h2 className="np-display text-3xl sm:text-4xl">
            Welcome to <em>NavPrana!</em>
          </h2>
          <div aria-hidden="true" className="np-ornament mt-5">
            ✦
          </div>
        </div>

        {/* Content */}
        <div className="relative px-6 sm:px-8 pt-6 pb-8 text-center">
          <div className="np-medallion np-medallion--dark w-14 h-14 mx-auto mb-4">
            <Gift size={24} strokeWidth={1.5} />
          </div>

          <h3 className="np-display text-xl sm:text-2xl mb-2.5">
            Get a Special Discount!
          </h3>

          <p className="text-[#efe6d0]/75 mb-6 text-sm leading-relaxed">
            Sign up today and receive an <strong className="font-semibold text-[#f0d790]">exclusive coupon code</strong> for
            your first order of our pure bilona desi ghee.
          </p>

          {/* Discount highlight */}
          <div className="rounded-2xl border border-dashed border-[#e2c47a]/60 bg-[#e2c47a]/[0.07] px-4 py-4 mb-7">
            <p className="text-[#f0d790] font-semibold text-sm sm:text-base uppercase tracking-[0.14em]">
              Special First-Order Discount
            </p>
            <p className="text-[#e9e1cc]/60 text-xs mt-1.5">
              Create your account to unlock the coupon
            </p>
          </div>

          {/* CTA Buttons */}
          <button
            onClick={handleSignup}
            className="np-btn-gold np-btn-block cursor-pointer mb-2"
          >
            Sign Up Now
            <ArrowRight size={16} />
          </button>

          <button
            onClick={handleDismiss}
            className="min-h-10 px-2 text-[#e9e1cc]/60 text-sm hover:text-[#fff8e6] transition cursor-pointer"
          >
            No thanks, I&apos;ll browse first
          </button>
        </div>
      </div>
    </div>
  );
};

export default SignupOfferPopup;
