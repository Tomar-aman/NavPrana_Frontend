"use client";

import { useEffect, useState } from "react";
import { usePricing } from "@/hooks/usePricing";
import { activeFestival } from "@/lib/festival";

/* The scrolling trust strip. Shared by the header (every inner page) and the
   homepage, where it sits under the hero banner instead.

   NOTE: it renders on EVERY page. Keep anything added here factual — health
   claims ("Boosts Immunity" etc.) need substantiation under FSSAI's
   Advertising and Claims Regulations 2018. */
export default function AnnouncementMarquee() {
  const { pricing } = usePricing();
  // Read after mount so a build made before the festival starts does not
  // hydrate into a mismatch.
  const [festival, setFestival] = useState(null);
  useEffect(() => setFestival(activeFestival()), []);

  return (
    <div className="animate-marquee whitespace-nowrap text-[#f3e6c2] text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.22em]">
      {[
        ...(festival?.name === "Diwali"
          ? [
              "🪔 Shubh Deepavali from NavPrana",
              `Order by ${festival.orderBy} for delivery before Diwali`,
            ]
          : []),
        `Free shipping above ₹${Math.round(pricing.free_shipping_threshold)}`,
        "Hand-churned bilona method",
        "Grass-fed, open grazing",
        "FSSAI certified",
        "One ingredient, nothing added",
      ].map((text) => (
        <span key={text} className="inline-flex items-center">
          <span className="mx-7">{text}</span>
          <span aria-hidden="true" className="text-[#c9a148]">✦</span>
        </span>
      ))}
    </div>
  );
}
