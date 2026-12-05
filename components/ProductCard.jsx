"use client";

import Link from "next/link";
import { ShoppingCart, Star, Zap } from "lucide-react";
import { useRouter } from "next/navigation";
import AutoCycleImage from "./AutoCycleImage";
import { generateSlug } from "@/utils/slug";

/**
 * One product card, used by both grids.
 *
 * The homepage grid and the /products grid carried two near-identical ninety-line
 * copies of this markup. When the card's link had to change from an onClick on a
 * <div> to a real <a href>, the same fix had to be made twice — which is the
 * signal that the card belongs in one place.
 *
 * The two call sites differed only in scale, so that is the only prop:
 *   size="lg"  homepage  — roomier padding, larger title
 *   size="sm"  /products — the denser grid
 *
 * Link behaviour worth preserving: the title is the anchor, and its `before`
 * pseudo-element stretches over the whole card so the entire card is clickable.
 * The CTA sits at z-20 to stay above that overlay. This keeps one crawlable
 * <a href> per card with the product name as its anchor text, without nesting a
 * <button> inside an <a> (which is invalid HTML).
 */

// The product photos are square, so the image box is too — a fixed height on
// a wider card cropped the jar's lid and base.
const SIZES = {
  lg: {
    image: "aspect-square",
    body: "p-5",
    title: "text-lg",
    rating: { box: "px-2 py-0.5", icon: 12, text: "text-xs" },
    price: "text-xl",
    gapBelowPrice: "mb-4",
    cta: "text-[11px] md:text-xs",
  },
  sm: {
    image: "aspect-square",
    body: "p-4",
    title: "text-base",
    rating: { box: "px-2 py-0.5", icon: 11, text: "text-[11px]" },
    price: "text-xl",
    gapBelowPrice: "mb-3",
    // A shade smaller: at this size two buttons share the card's width and
    // "Add to Cart" is the label with the least room to spare.
    cta: "text-[11px] md:text-xs",
  },
};

// Luxury skin shared by both grids: ivory card, gold hairline, forest and
// gold controls — the same language as the rest of the site.
const LUX_SKIN = {
  card: "group relative bg-[#fffdf8] rounded-3xl border border-[#b8913a]/20 shadow-[0_20px_48px_-30px_rgba(60,45,20,0.4)] hover:shadow-[0_36px_70px_-34px_rgba(60,45,20,0.52)] hover:border-[#b8913a]/45 hover:-translate-y-1.5 transition-all duration-500 overflow-hidden flex flex-col h-full",
  imageBg: "bg-[#f7f2e7]",
  badge: "absolute top-4 left-4 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] rounded-full bg-[#12201a] text-[#f0d790] ring-1 ring-[#e2c47a]/40 shadow-sm z-20",
  title: "text-lg md:text-xl font-semibold tracking-tight text-[#1b261b] leading-snug",
  ratingBox: "bg-[#f3e6c2]/75 ring-1 ring-[#b8913a]/25 rounded-full",
  ratingText: "text-[#8a6820]",
  star: "text-[#b8913a] fill-[#b8913a]",
  chip: "px-2.5 py-1 rounded-full border border-[#b8913a]/25 text-[#6b5a35] text-[10px] uppercase tracking-[0.08em] font-medium",
  price: "text-2xl font-bold tracking-tight tabular-nums text-[#1b261b]",
  sizeTag: "text-[10px] uppercase tracking-[0.16em] text-[#8a6820] font-semibold border border-[#b8913a]/30 px-2.5 py-1 rounded-full",
  addBtn: "border border-[#1b3324]/80 bg-transparent text-[#1b3324] hover:bg-[#1b3324] hover:text-[#fbf5e6] rounded-full uppercase tracking-[0.08em]",
  buyBtn: "bg-gradient-to-br from-[#2d6e2d] to-[#173d1d] text-[#fbf5e6] hover:brightness-110 rounded-full uppercase tracking-[0.08em] shadow-[0_12px_24px_-12px_rgba(23,61,29,0.8)]",
};

export default function ProductCard({
  product,
  isInCart,
  onAddToCart,
  onBuyNow,
  size = "sm",
}) {
  const router = useRouter();
  const s = SIZES[size] ?? SIZES.sm;
  const k = LUX_SKIN;
  const href = `/products/${generateSlug(product.name)}`;

  // family_rating pools the ratings of a product's other pack sizes, so the
  // card agrees with the product page instead of showing a bare API average
  // (or nothing at all, for a variant whose reviews all sit on the other size).
  const rating = product.family_rating ?? product.average_rating;
  const reviewCount = product.family_review_count ?? product.reviews?.length ?? 0;

  return (
    <div className={k.card}>
      {/* Image */}
      <div className={`relative w-full ${s.image} overflow-hidden ${k.imageBg}`}>
        <AutoCycleImage
          images={product.images}
          alt={product.name}
          className="group-hover:scale-105"
        />
        {product.discount_precent && (
          <div className={k.badge}>
            Save {parseInt(product.discount_precent)}%
          </div>
        )}
      </div>

      {/* Info */}
      <div className={`${size === "lg" ? "p-6 md:p-7" : "p-5 md:p-6"} flex flex-col flex-1`}>
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className={k.title || `${s.title} font-semibold text-foreground leading-tight`}>
            <Link
              href={href}
              className="hover:text-primary transition before:absolute before:inset-0 before:z-10 before:content-['']"
            >
              {product.name}
            </Link>
          </h3>
          {rating > 0 && (
            <div
              className={`flex items-center gap-1 shrink-0 ${s.rating.box} ${k.ratingBox}`}
            >
              <Star
                size={s.rating.icon}
                className={k.star}
              />
              <span className={`${s.rating.text} font-bold ${k.ratingText}`}>
                {Number(rating).toFixed(1)}
              </span>
              {reviewCount > 0 && (
                <span className={`${s.rating.text} font-medium ${k.ratingText} opacity-70`}>
                  ({reviewCount})
                </span>
              )}
            </div>
          )}
        </div>

        {/* Features */}
        {product.features?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {product.features.slice(0, 3).map((feature, i) => (
              <span
                key={i}
                className={k.chip}
              >
                {feature.feature}
              </span>
            ))}
          </div>
        )}

        {/* Price + size */}
        <div className={`flex items-end justify-between ${s.gapBelowPrice}`}>
          <div className="flex items-baseline gap-2">
            <span className={k.price || `${s.price} font-bold text-foreground`}>
              ₹{product.price}
            </span>
            {product.max_price &&
              Number(product.max_price) > Number(product.price) && (
                <span className="text-sm text-muted-foreground line-through">
                  ₹{product.max_price}
                </span>
              )}
          </div>
          {product.size && (
            <span className={k.sizeTag}>
              {product.size}
            </span>
          )}
        </div>

        {/* CTA — z-20 keeps it above the card's stretched link overlay.
            Two buttons, so only one of them can be the filled one: Buy Now
            takes it, the cart button steps back to an outline. Two identical
            solid blocks would leave the shopper picking between them. */}
        <div
          className={`mt-auto relative z-20 grid gap-2 ${onBuyNow ? "grid-cols-2" : "grid-cols-1"
            }`}
        >
          <button
            onClick={() =>
              isInCart ? router.push("/cart") : onAddToCart(product.id)
            }
            className={`w-full flex items-center justify-center gap-1.5 px-3 py-2.5 ${s.cta} ${k.addBtn} font-semibold transition cursor-pointer whitespace-nowrap`}
          >
            <ShoppingCart size={14} />
            {isInCart ? "Go to Cart" : "Add to Cart"}
          </button>

          {onBuyNow && (
            <button
              onClick={() => onBuyNow(product.id)}
              className={`w-full flex items-center justify-center gap-1.5 px-3 py-2.5 ${s.cta} ${k.buyBtn} font-semibold transition cursor-pointer whitespace-nowrap`}
            >
              <Zap size={14} />
              Buy Now
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
