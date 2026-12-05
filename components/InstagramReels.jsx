"use client";

import { useState, useEffect, useRef } from "react";
import { Instagram, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import InstagramPhone, { InstagramPhoneSkeleton } from "./InstagramPhone";

const INSTAGRAM_PROFILE = "https://www.instagram.com/navprana/";

const InstagramReels = ({ initialReels = [] }) => {
  const [reels, setReels] = useState(initialReels);
  const [loading, setLoading] = useState(initialReels.length === 0);
  const [error, setError] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (initialReels.length > 0) return;
    const fetchReels = async () => {
      try {
        const res = await fetch("/api/reels");
        const json = await res.json();
        const data = json?.results || json || [];
        setReels(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Failed to fetch reels:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    fetchReels();
  }, [initialReels.length]);

  const scroll = (direction) => {
    if (!scrollRef.current) return;
    const scrollAmount = 350;
    scrollRef.current.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };

  // Don't render section if no reels and not loading
  if (!loading && (error || reels.length === 0)) return null;

  return (
    <section
      id="social-proof"
      className="np-surface-alt np-grain py-16 md:py-24 px-4 sm:px-6 lg:px-10 overflow-hidden"
    >
      <div className="container mx-auto">
        {/* Section Header */}
        <div className="np-reveal text-center mb-12 md:mb-14">
          <div className="np-eyebrow">From Our Community</div>
          {/* "Real Results" implied a health outcome we cannot substantiate —
              these are Instagram reels, so say that instead. */}
          <h2 className="np-display text-3xl sm:text-4xl md:text-5xl mb-4 md:mb-5">
            From our{" "}
            <span className="text-gradient">kitchen and yours</span>
          </h2>
          <p className="np-lead max-w-2xl mx-auto">
            Reels from the unit in Morena, and from people cooking with
            NavPrana ghee at home.
          </p>
        </div>

        {/* Horizontal scroll container with nav buttons */}
        <div className="relative group/scroll">
          {/* Left arrow */}
          <button
            onClick={() => scroll("left")}
            className="hidden md:flex absolute -left-5 top-[340px] -translate-y-1/2 z-10 w-12 h-12 rounded-full bg-[#fffdf8] ring-1 ring-[#b8913a]/30 shadow-[0_14px_30px_-14px_rgba(60,45,20,0.5)] items-center justify-center text-[#8a6820] hover:bg-[#12201a] hover:text-[#f0d790] transition-all opacity-0 group-hover/scroll:opacity-100 cursor-pointer"
            aria-label="Scroll left"
          >
            <ChevronLeft size={22} />
          </button>

          {/* Right arrow */}
          <button
            onClick={() => scroll("right")}
            className="hidden md:flex absolute -right-5 top-[340px] -translate-y-1/2 z-10 w-12 h-12 rounded-full bg-[#fffdf8] ring-1 ring-[#b8913a]/30 shadow-[0_14px_30px_-14px_rgba(60,45,20,0.5)] items-center justify-center text-[#8a6820] hover:bg-[#12201a] hover:text-[#f0d790] transition-all opacity-0 group-hover/scroll:opacity-100 cursor-pointer"
            aria-label="Scroll right"
          >
            <ChevronRight size={22} />
          </button>

          {/* Scrollable row */}
          <div
            ref={scrollRef}
            className="flex gap-6 md:gap-9 overflow-x-auto pt-4 pb-10 px-2 scrollbar-hide justify-start"
            style={{
              scrollbarWidth: "none",
              msOverflowStyle: "none",
              WebkitOverflowScrolling: "touch",
            }}
          >
            {loading
              ? Array.from({ length: 4 }).map((_, i) => (
                <InstagramPhoneSkeleton key={i} />
              ))
              : reels.map((reel) => (
                <InstagramPhone
                  key={reel.id}
                  url={reel.instagram_url}
                  caption={reel.caption}
                />
              ))}
          </div>
        </div>

        {/* Follow CTA */}
        <div className="text-center mt-14">
          <a
            href={INSTAGRAM_PROFILE}
            target="_blank"
            rel="noopener noreferrer"
            className="np-btn-primary group"
          >
            <Instagram size={18} />
            Follow @navprana on Instagram
            <ArrowRight
              size={16}
              className="group-hover:translate-x-0.5 transition-transform"
            />
          </a>
          <p className="text-[10px] uppercase tracking-[0.22em] text-[#8a6820] font-semibold mt-5">
            Join our community of 5000+ health-conscious families
          </p>
        </div>
      </div>
    </section>
  );
};

export default InstagramReels;
