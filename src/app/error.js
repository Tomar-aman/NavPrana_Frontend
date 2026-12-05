"use client";

import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";

export default function Error({ error, reset }) {
  useEffect(() => {
    console.error("Page error:", error);
  }, [error]);

  return (
    <div className="relative min-h-screen np-surface-alt np-grain overflow-hidden flex items-center justify-center px-4 pt-32 pb-20">
      {/* soft golden halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-48 left-1/2 -translate-x-1/2 w-[900px] h-[520px] rounded-full bg-[#e2c47a]/25 blur-3xl"
      />
      <div className="relative np-card text-center max-w-md w-full px-6 py-10 sm:px-10 sm:py-12">
        <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-[#9f2d20]/10 ring-1 ring-[#9f2d20]/25 text-[#9f2d20] flex items-center justify-center">
          <AlertTriangle className="w-7 h-7" strokeWidth={1.6} aria-hidden="true" />
        </div>
        <h2 className="np-display text-3xl mb-2">Something went wrong</h2>
        <div aria-hidden="true" className="np-ornament my-5">
          ✦
        </div>
        <p className="text-[15px] text-[#526050] leading-relaxed mb-8">
          We encountered an unexpected error. Please try again.
        </p>
        <button
          onClick={() => reset()}
          className="np-btn-primary cursor-pointer"
        >
          Try Again
        </button>
      </div>
    </div>
  );
}
