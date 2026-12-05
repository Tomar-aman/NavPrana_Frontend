"use client";

import { useState } from "react";
import { Instagram, ArrowRight } from "lucide-react";

/**
 * An Instagram reel shown inside an iPhone mockup. Used by the homepage
 * community reels and the founders' videos on /about.
 *
 * The reel is the unchanged Instagram embed (it does not play inline — tapping
 * it opens Instagram). Only the frame around it is ours.
 */

// Convert Instagram URL to embed URL
const getEmbedUrl = (url) => {
  const cleanUrl = url.replace(/\/+$/, "");
  return `${cleanUrl}/embed/`;
};

// Phone and screen sizes, shared by the card and its skeleton.
const PHONE_W = "w-[290px] sm:w-[300px] md:w-[318px]";
const SCREEN_H = "h-[570px] sm:h-[610px] md:h-[648px]";

/** iOS-style status bar: time, Dynamic Island, signal / wifi / battery. */
const StatusBar = () => (
  <div
    aria-hidden="true"
    className="relative h-[42px] shrink-0 bg-white flex items-center justify-between pl-6 pr-5 sm:pl-7 sm:pr-6 text-[#111]"
  >
    <span className="text-[13px] font-semibold tracking-tight tabular-nums">9:41</span>
    <span className="absolute left-1/2 top-[10px] sm:top-[9px] -translate-x-1/2 w-[72px] sm:w-[86px] h-[22px] sm:h-[25px] rounded-full bg-black" />
    <span className="flex items-center gap-[5px]">
      <svg width="17" height="11" viewBox="0 0 17 11" fill="currentColor">
        <rect x="0" y="7" width="3" height="4" rx="1" />
        <rect x="4.5" y="5" width="3" height="6" rx="1" />
        <rect x="9" y="2.5" width="3" height="8.5" rx="1" />
        <rect x="13.5" y="0" width="3" height="11" rx="1" />
      </svg>
      <svg width="15" height="11" viewBox="0 0 15 11" fill="currentColor">
        <path d="M7.5 2.3c2.1 0 4 .8 5.5 2.1l1-1.1A9.5 9.5 0 0 0 7.5.8 9.5 9.5 0 0 0 1 3.3l1 1.1a8 8 0 0 1 5.5-2.1Zm0 3c1.3 0 2.5.5 3.4 1.3l1-1.1a6.4 6.4 0 0 0-8.8 0l1 1.1c.9-.8 2.1-1.3 3.4-1.3Zm0 3c-.6 0-1.1.2-1.5.6L7.5 10.5 9 8.9c-.4-.4-.9-.6-1.5-.6Z" />
      </svg>
      <svg width="25" height="12" viewBox="0 0 25 12" fill="currentColor">
        <rect x="0.5" y="0.5" width="21" height="11" rx="3.3" fill="none" stroke="currentColor" opacity=".4" />
        <rect x="2" y="2" width="18" height="8" rx="2" />
        <path d="M23 4v4c.8-.3 1.3-1.1 1.3-2S23.8 4.3 23 4Z" opacity=".4" />
      </svg>
    </span>
  </div>
);

/**
 * iPhone mockup: gold-titanium band, black bezel, side buttons, status bar
 * with the Dynamic Island, home indicator and a faint glass glare. The reel
 * itself is the unchanged Instagram embed, sitting where the app would be.
 */
const PhoneFrame = ({ children }) => (
  <div className={`relative ${PHONE_W} mx-auto`}>
    {/* side buttons: action + volume on the left, power on the right */}
    {[
      ["-left-[3px] rounded-l-[3px]", "top-[112px] h-[26px]"],
      ["-left-[3px] rounded-l-[3px]", "top-[158px] h-[50px]"],
      ["-left-[3px] rounded-l-[3px]", "top-[218px] h-[50px]"],
      ["-right-[3px] rounded-r-[3px]", "top-[176px] h-[78px]"],
    ].map(([side, pos], i) => (
      <span
        key={i}
        aria-hidden="true"
        className={`absolute ${side} ${pos} w-[4px] bg-gradient-to-b from-[#d9bf7f] via-[#a7822f] to-[#7a5c1e]`}
      />
    ))}

    {/* titanium band */}
    <div className="relative rounded-[3.1rem] p-[3px] bg-[linear-gradient(145deg,#f4e5bd_0%,#c9a148_28%,#7a5c1e_52%,#e2c47a_78%,#8a6820_100%)] shadow-[0_44px_80px_-34px_rgba(18,32,26,0.6),0_18px_36px_-24px_rgba(60,45,20,0.45)] transition-shadow duration-500 group-hover/phone:shadow-[0_56px_96px_-36px_rgba(18,32,26,0.7),0_22px_40px_-24px_rgba(60,45,20,0.5)]">
      {/* bezel */}
      <div className="rounded-[2.95rem] bg-[#0b0b0c] p-[9px] ring-1 ring-black/80">
        {/* screen */}
        <div className={`@container relative ${SCREEN_H} rounded-[2.4rem] overflow-hidden bg-white flex flex-col isolate`}>
          <StatusBar />
          <div className="relative flex-1 min-h-0 bg-white flex flex-col">{children}</div>
          {/* home indicator */}
          <div aria-hidden="true" className="h-[22px] shrink-0 bg-white flex items-center justify-center">
            <span className="w-[112px] h-[5px] rounded-full bg-[#111]" />
          </div>
          {/* glass glare */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 bg-[linear-gradient(115deg,rgba(255,255,255,0.22)_0%,rgba(255,255,255,0.06)_22%,rgba(255,255,255,0)_38%)]"
          />
        </div>
      </div>
    </div>
  </div>
);

// The Instagram embed is a cross-origin iframe, so its footer ("View more on
// Instagram", likes, "Add a comment") cannot be styled away. Instead the frame
// is cropped to the embed's header (55px) plus its 4:5 media box (125% of the
// width) — `cqw` is the phone screen's width — and the footer falls outside.
const EMBED_CROP = "h-[calc(55px+125cqw)]";

export default function InstagramPhone({ url, caption, title }) {
  const [isLoaded, setIsLoaded] = useState(false);

  return (
    <div className="group/phone shrink-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-2">
      <PhoneFrame>
        <div className={`relative shrink-0 overflow-hidden ${EMBED_CROP}`}>
          {/* Loading skeleton */}
          {!isLoaded && (
            <div className="absolute inset-0 bg-[#faf6ee] flex flex-col items-center justify-center gap-4 z-10">
              <div className="np-medallion w-14 h-14">
                <Instagram size={22} className="animate-pulse" />
              </div>
              <div className="space-y-2 w-3/4">
                <div className="h-2 bg-[#e8dcc0] rounded-full animate-pulse" />
                <div className="h-2 bg-[#efe5cf] rounded-full animate-pulse w-2/3 mx-auto" />
              </div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#8a7a55]">Loading reel</p>
            </div>
          )}

          <iframe
            src={getEmbedUrl(url)}
            className="absolute inset-x-0 top-0 w-full h-[760px] border-0"
            loading="lazy"
            scrolling="no"
            allowtransparency="true"
            allow="encrypted-media"
            title={title || caption || "Instagram Reel"}
            onLoad={() => setIsLoaded(true)}
            style={{ overflow: "hidden" }}
          />
        </div>

        {/* Caption, set like the Instagram app */}
        <div className="flex-1 min-h-0 flex flex-col px-4 pt-3 pb-1.5 border-t border-black/5">
          {caption && (
            <p className="text-[12.5px] leading-[1.45] text-[#111] line-clamp-3">
              <span className="font-semibold mr-1.5">navprana</span>
              {caption}
            </p>
          )}
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-auto inline-flex items-center gap-1.5 self-start text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8a6820] hover:text-[#1b261b] transition-colors"
          >
            <Instagram size={12} />
            Watch on Instagram
            <ArrowRight size={11} />
          </a>
        </div>
      </PhoneFrame>
    </div>
  );
}

/** Placeholder phone while the reel list loads. */
export const InstagramPhoneSkeleton = () => (
  <div className="shrink-0">
    <PhoneFrame>
      <div className="absolute inset-0 bg-[#f2eadb] animate-pulse" />
    </PhoneFrame>
  </div>
);
