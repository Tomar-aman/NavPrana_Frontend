"use client";

import { useState, useEffect, useRef } from "react";
import { ShoppingCart, Zap } from "lucide-react";

const StickyCartBar = ({ product, isInCart, onAddToCart, onGoToCart, onBuyNow }) => {
  const [isVisible, setIsVisible] = useState(false);
  const sentinelRef = useRef(null);

  useEffect(() => {
    // Watch when the main "Add to Cart" button scrolls out of view
    const observer = new IntersectionObserver(
      ([entry]) => {
        // Show sticky bar when the sentinel (original button area) is NOT visible
        setIsVisible(!entry.isIntersecting);
      },
      { threshold: 0 }
    );

    if (sentinelRef.current) {
      observer.observe(sentinelRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <>
      {/* Invisible sentinel — place this near the original Add to Cart button */}
      <div ref={sentinelRef} className="w-0 h-0" />

      {/* Sticky bar */}
      <div
        className={`fixed bottom-0 left-0 right-0 z-50 bg-[#fffdf8]/90 backdrop-blur-md border-t border-[#b8913a]/30 shadow-[0_-20px_44px_-28px_rgba(60,45,20,0.5)] pb-[env(safe-area-inset-bottom)] transition-transform duration-300 ${isVisible ? "translate-y-0" : "translate-y-full"
          }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3 sm:gap-4">
          {/* Product info */}
          <div className="flex-1 min-w-0">
            <p className="font-semibold tracking-tight text-[#1b261b] text-[13px] sm:text-sm truncate">
              {product.name}
            </p>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-[#1b261b] font-bold text-lg tracking-tight tabular-nums">₹{Math.round(Number(product.price))}</span>
              {/* MRP is dropped on the narrowest phones, where it ran under the cart button. */}
              {product.max_price && (
                <span className="hidden min-[380px]:inline line-through decoration-[#b8913a]/60 text-[#a39a85] text-sm tabular-nums">
                  ₹{Math.round(Number(product.max_price))}
                </span>
              )}
            </div>
          </div>

          {/* CTAs — secondary cart action, then the direct-to-checkout button */}
          <div className="flex items-center gap-2 shrink-0">
            {isInCart ? (
              <button
                onClick={onGoToCart}
                className="flex items-center justify-center gap-2 min-h-[44px] min-w-[44px] px-3 sm:px-5 rounded-full border border-[#1b3324]/55 text-[#1b3324] text-[0.68rem] font-semibold uppercase tracking-[0.14em] hover:bg-[#1b3324] hover:text-[#fbf5e6] transition cursor-pointer whitespace-nowrap"
              >
                <ShoppingCart size={17} />
                <span className="hidden sm:inline">Go to Cart</span>
              </button>
            ) : (
              <button
                onClick={() => onAddToCart(product.id)}
                className="flex items-center justify-center gap-2 min-h-[44px] min-w-[44px] px-3 sm:px-5 rounded-full border border-[#1b3324]/55 text-[#1b3324] text-[0.68rem] font-semibold uppercase tracking-[0.14em] hover:bg-[#1b3324] hover:text-[#fbf5e6] transition cursor-pointer whitespace-nowrap"
              >
                <ShoppingCart size={17} />
                <span className="hidden sm:inline">Add to Cart</span>
              </button>
            )}

            {onBuyNow && (
              <button
                onClick={onBuyNow}
                className="np-btn-primary np-btn-sm min-h-[44px] cursor-pointer whitespace-nowrap"
              >
                <Zap size={16} />
                Buy Now
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default StickyCartBar;
