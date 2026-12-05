"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import Image from "next/image";
import {
  ShoppingCart,
  Minus,
  Plus,
  Truck,
  Shield,
  RotateCcw,
  Leaf,
  Award,
  ChevronDown,
  Star,
  CheckCircle2,
  Image as ImageIcon,
  Send,
  ExternalLink
} from "lucide-react";

import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import { addToCart, getCart } from "@/redux/features/cartSlice";
import { trackViewContent, trackAddToCart } from "@/lib/meta-pixel";
import { toast } from "sonner";
import StickyCartBar from "../../../../components/StickyCartBar";
import SectionHeading from "../../../../components/premium/SectionHeading";
import { generateSlug } from "@/utils/slug";
import { milkSource, milkType } from "@/lib/site";
import ProductGuide from "./ProductGuide";
import { familyReviews, averageRating } from "@/lib/reviews";
import { getAmazonUrl } from "@/lib/amazon";
import { trackEvent } from "@/lib/analytics";
import Link from "next/link";
import { whatsappUrl, trackWhatsAppClick } from "@/lib/whatsapp";
import { WhatsAppIcon } from "../../../../components/WhatsAppButton";
import { usePricing } from "@/hooks/usePricing";

// Added: Image Magnifier Component for premium feel
const ImageMagnifier = ({ src, alt }) => {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [showMagnifier, setShowMagnifier] = useState(false);
  const [cursorPosition, setCursorPosition] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.pageX - left - window.scrollX) / width) * 100;
    const y = ((e.pageY - top - window.scrollY) / height) * 100;
    setPosition({ x, y });
    setCursorPosition({ x: e.pageX - left - window.scrollX, y: e.pageY - top - window.scrollY });
  };

  return (
    <div
      className="relative w-full h-full overflow-hidden cursor-crosshair group"
      onMouseEnter={() => setShowMagnifier(true)}
      onMouseLeave={() => setShowMagnifier(false)}
      onMouseMove={handleMouseMove}
    >
      <Image src={src} alt={alt} fill className="object-cover" />
      {showMagnifier && (
        <div
          className="absolute pointer-events-none rounded-full border-4 border-[#fffdf8] ring-1 ring-[#b8913a]/40 shadow-2xl bg-[#fffdf8] z-50 hidden md:block"
          style={{
            width: "200px",
            height: "200px",
            left: `${cursorPosition.x - 100}px`,
            top: `${cursorPosition.y - 100}px`,
            backgroundImage: `url(${src})`,
            backgroundPosition: `${position.x}% ${position.y}%`,
            backgroundSize: "250%",
            backgroundRepeat: "no-repeat",
          }}
        />
      )}
    </div>
  );
};

// Added: Accordion Component for premium feel
const reviewDate = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
};

const Accordion = ({ title, children, isOpen, onClick }) => {
  return (
    <div className={`np-card mb-4 overflow-hidden ${isOpen ? 'border-[#b8913a]/50' : 'hover:border-[#b8913a]/40'}`}>
      <button
        onClick={onClick}
        className="w-full flex items-center justify-between gap-4 p-5 md:p-7 text-left transition-colors rounded-[1.5rem] focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#e2c47a]/70"
      >
        <span className={`text-base md:text-lg font-semibold tracking-tight transition-colors ${isOpen ? 'text-[#1b4d23]' : 'text-[#1b261b]'}`}>{title}</span>
        <div className={`shrink-0 w-10 h-10 flex items-center justify-center rounded-full ring-1 ring-[#b8913a]/30 transition-all duration-300 ${isOpen ? "rotate-180 bg-[#12201a] text-[#f0d790]" : "bg-[#fffdf8] text-[#8a6820] hover:bg-[#f3e6c2]/50"}`}>
            <ChevronDown size={18} className="currentColor" />
        </div>
      </button>
      <div
        className={`transition-all duration-500 ease-in-out overflow-hidden ${
          isOpen ? "max-h-[6000px] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="p-5 md:p-7 pt-0 border-t border-[#b8913a]/15 mt-1 text-base text-[#526050] prose max-w-none leading-relaxed prose-headings:text-[#1b261b] prose-strong:text-[#1b261b] prose-a:text-[#1b4d23]">
          {children}
        </div>
      </div>
    </div>
  );
};

const ComparisonGrid = ({ milk = "A2 Grass-fed" }) => {
  return (
    <section className="np-surface-dark np-on-dark np-grain overflow-hidden py-16 md:py-24 px-4 sm:px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[500px] rounded-full bg-[#e2c47a]/10 blur-3xl"
      />
      <div className="relative container mx-auto max-w-5xl">
        <div className="text-center mb-10 md:mb-14">
          <div className="np-eyebrow">The Bilona Difference</div>
          <h2 className="np-display text-3xl sm:text-4xl md:text-[2.75rem]">NavPrana vs <em>Commercial Ghee</em></h2>
          <p className="np-lead mt-4 max-w-2xl mx-auto">See why our traditional Bilona ghee stands out from the rest.</p>
        </div>
        <div className="np-glass overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr>
                  <th className="p-5 md:px-7 border-b border-[#e2c47a]/15 font-semibold text-[#e9e1cc]/55 w-1/3 uppercase text-[10px] tracking-[0.2em]">Features</th>
                  <th className="p-5 md:px-7 border-b border-[#e2c47a]/30 font-semibold text-[#f0d790] bg-[#e2c47a]/[0.08] w-1/3 uppercase text-[10px] tracking-[0.2em]">NavPrana A2 Bilona Ghee</th>
                  <th className="p-5 md:px-7 border-b border-[#e2c47a]/15 font-semibold text-[#e9e1cc]/55 w-1/3 uppercase text-[10px] tracking-[0.2em]">Commercial Ghee</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { feature: "Process", nav: "Traditional Bilona (Curd)", com: "Cream Separation" },
                  { feature: "Milk Quality", nav: `${milk}, grass-fed`, com: "Mixed/A1 Milk" },
                  { feature: "Nutrients", nav: "High in CLA & Vitamins", com: "Low Nutritional Value" },
                  { feature: "Aroma & Texture", nav: "Rich, Granular (Danedar)", com: "Flat, Artificial Smell" },
                  { feature: "Additives", nav: "100% Pure, Zero Preservatives", com: "Colors & Flavors Added" },
                ].map((row, idx) => (
                  <tr key={idx} className="transition-colors hover:bg-white/[0.03] [&:last-child>td]:border-b-0">
                    <td className="p-5 md:px-7 border-b border-[#e2c47a]/10 text-sm font-semibold text-[#f3ecdd]">{row.feature}</td>
                    <td className="p-5 md:px-7 border-b border-[#e2c47a]/15 bg-[#e2c47a]/[0.08]">
                      <div className="flex items-center gap-3">
                        <div className="np-medallion np-medallion--dark w-7 h-7"><CheckCircle2 size={14} className="shrink-0" /></div>
                        <span className="text-sm font-semibold text-[#fbf5e6]">{row.nav}</span>
                      </div>
                    </td>
                    <td className="p-5 md:px-7 border-b border-[#e2c47a]/10">
                       <div className="flex items-center gap-3">
                        <div className="w-7 h-7 shrink-0 flex items-center justify-center rounded-full ring-1 ring-white/15"><Minus size={14} className="text-[#e9e1cc]/40 shrink-0" /></div>
                        <span className="text-sm text-[#e9e1cc]/55">{row.com}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
};


// lucide-react ships no brand marks, so the Amazon "smile" arc is inlined —
// it sits beside the "Buy on Amazon" label, which carries the wordmark itself.
const AmazonMark = ({ className = "" }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="#FF9900"
    strokeWidth="2.4"
    strokeLinecap="round"
    className={className}
    aria-hidden="true"
    focusable="false"
  >
    <path d="M3 14c5.4 4.3 12.6 4.3 18 0" />
    <path d="M18.6 15.8 21.2 13.6" />
    <path d="M17.6 12.1 21.2 13.6" />
  </svg>
);

const ProductDetailsClient = ({ product, catalogue = [] }) => {
  const dispatch = useDispatch();
  const router = useRouter();
  const { items: cartItems } = useSelector((state) => state.cart);
  const { list: reduxProducts } = useSelector((state) => state.product);
  const { isAuthenticated } = useSelector((state) => state.auth);

  // Server-fetched catalogue so the size-variant links exist in the initial
  // HTML. Reading only from Redux meant the variants were missing on first
  // paint and invisible to crawlers.
  const allProducts = reduxProducts.length > 0 ? reduxProducts : catalogue;

  // Cow vs buffalo, for copy that must not contradict the product name.
  // Same helper the Product JSON-LD uses, so the page and the schema can never
  // disagree about which milk this SKU is made from.
  const milkLabel = milkSource(product);
  const { pricing } = usePricing();
  // Descriptive alt text: the admin leaves alt_text blank on product images,
  // and the bare product name tells image search nothing about the jar.
  const imageAlt = (img, i) =>
    img?.alt_text ||
    `${product.name} — pure ${milkType(product) === "cow" ? "A2 desi cow" : "A2 buffalo"} bilona ghee by NavPrana${i ? `, view ${i + 1}` : ""}`;

  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeAccordion, setActiveAccordion] = useState("description");
  const reviewsRef = useRef(null);

  // Variant matching
  // Assume products with same first 2 words in name are variants
  const baseNameWords = product.name.split(" ").slice(0, 3).join(" ");
  const variants = allProducts.filter(p => p.name.includes(baseNameWords) && p.id !== product.id);

  // Delivery estimation logic
  const [deliveryDate, setDeliveryDate] = useState("");
  // NOTE: there used to be an "Order within 02h:45m" countdown here that
  // restarted at 2h45m every time it hit zero. A timer with no real deadline
  // is "false urgency", listed in India's 2023 Dark Patterns guidelines, and
  // shoppers who notice the reset stop trusting the rest of the page.
  useEffect(() => {
    const date = new Date();
    date.setDate(date.getDate() + 5);
    const options = { weekday: 'short', month: 'short', day: 'numeric' };
    setDeliveryDate(date.toLocaleDateString('en-IN', options));
  }, []);

  // 📊 Meta Pixel — ViewContent on product view
  useEffect(() => {
    trackViewContent(product);
  }, [product]);

  const handleAddToCart = (productId) => {
    // Signed-out shoppers get a local cart instead of a detour to /signin —
    // it is merged into their account during guest checkout.
    dispatch(addToCart({ product: productId, quantity, productDetail: product }))
      .unwrap()
      .then(() => {
        toast.success("Product added to cart");
        dispatch(getCart());
        // 📊 Meta Pixel — AddToCart
        trackAddToCart(product, quantity);
      })
      .catch((err) => {
        toast.error(typeof err === "string" ? err : "Failed to add to cart");
      });
  };

  const handleBuyNow = async () => {
    try {
      if (!isInCart) {
        await dispatch(
          addToCart({ product: product.id, quantity, productDetail: product }),
        ).unwrap();
        dispatch(getCart());
        // 📊 Same AddToCart as the Add to Cart button; Buy Now used to skip it.
        trackAddToCart(product, quantity);
      }
      router.push("/checkout");
    } catch (error) {
      toast.error(
        typeof error === "string" ? error : "Something went wrong. Please try again."
      );
    }
  };


  const isInCart = cartItems.some((item) => item.product === product.id);

  // Amazon listing for this SKU, or null when none is configured — the button
  // is only rendered when there is a real listing to send shoppers to.
  const amazonUrl = getAmazonUrl(product);

  const handleAmazonClick = () => {
    trackEvent("marketplace_click", {
      marketplace: "amazon",
      item_id: product.id,
      item_name: product.name,
    });
  };

  const handleQuantityChange = (val) => {
    setQuantity((prev) => Math.max(1, prev + val));
  };

  const toggleAccordion = (id) => {
    setActiveAccordion(activeAccordion === id ? "" : id);
  };

  const openReviews = () => {
    setActiveAccordion("reviews");
    // Scroll on the next frame, once the accordion has been told to open.
    requestAnimationFrame(() => {
      reviewsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  // 1 Ltr and 500 ml are the same ghee in two jars, so they share one review
  // pool — otherwise the 500 ml page reads as though nobody has bought it.
  // Cow and buffalo pool separately. Sourced from the server catalogue, whose
  // reviews have already had buyer emails stripped.
  const reviews = useMemo(
    () => familyReviews(product, catalogue),
    [product, catalogue],
  );
  const reviewCount = reviews.length;
  const pooledRating = averageRating(reviews);
  const ratingValue = pooledRating
    ? pooledRating.toFixed(1)
    : product.average_rating
      ? Number(product.average_rating).toFixed(1)
      : "5.0";

  const images = product.images || [];
  const mainImage = images[selectedImage]?.image || "/placeholder.png";

  const trustBadges = [
    { icon: Truck, label: "Free Shipping", desc: `On orders above ₹${Math.round(pricing.free_shipping_threshold)}` },
    { icon: Shield, label: "Quality Assured", desc: "Lab tested pure ghee" },
    // Links to the full terms: first-time buyers look for the return policy
    // before they trust a new ghee brand with an order.
    { icon: RotateCcw, label: "7-Day Returns", desc: "Damaged jar? Free replacement or refund", href: "/refund-policy" },
  ];

  return (
    <div className="np-page">
      <main>
        {/* No np-grain on this band: its `isolation: isolate` would trap the
            fixed StickyCartBar (rendered inside the info column) under the
            sections that follow. */}
        <section className="np-surface-alt np-page-offset pb-16 md:pb-24 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
        {/* Breadcrumb — real links, not <span onClick>. These match the
            BreadcrumbList JSON-LD in ../layout.js, and Googlebot can follow
            them; click handlers it cannot. */}
        <nav
          aria-label="Breadcrumb"
          className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8a7a55] mb-8 md:mb-10"
        >
          <ol className="flex items-center gap-2.5 min-w-0">
            <li className="shrink-0">
              <Link href="/" className="hover:text-[#1b261b] transition-colors">
                Home
              </Link>
            </li>
            <li aria-hidden="true" className="shrink-0 text-[#b8913a]">✦</li>
            <li className="shrink-0">
              <Link href="/products" className="hover:text-[#1b261b] transition-colors">
                Products
              </Link>
            </li>
            <li aria-hidden="true" className="shrink-0 text-[#b8913a]">✦</li>
            <li className="min-w-0 text-[#8a6820] truncate" aria-current="page">
              {product.name}
            </li>
          </ol>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
          {/* IMAGE SECTION — self-start: as a grid item it otherwise stretches
              to the much taller info column, and the square photo with it. */}
          <div className="flex flex-col-reverse md:flex-row gap-4 min-w-0 self-start">
             {/* Thumbnails (Vertical on desktop, horizontal on mobile). On
                 desktop the strip is taken out of flow so it scrolls inside the
                 main image's height: in flow, seven thumbnails made the row
                 taller than the image is wide, the row stretched the image box
                 to match, and the square photo was cropped into a tall strip. */}
             <div className="relative w-full md:w-20 shrink-0">
             <div className="flex md:flex-col gap-3 overflow-x-auto md:overflow-x-visible md:overflow-y-auto p-1 pb-2 md:pb-1 hide-scrollbar md:absolute md:inset-0">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={`relative aspect-square w-16 md:w-full shrink-0 rounded-[0.9rem] overflow-hidden border bg-[#fffdf8] transition-all duration-300 ${selectedImage === i
                    ? "border-[#b8913a] ring-2 ring-[#e2c47a]/45 shadow-[0_10px_22px_-12px_rgba(184,145,58,0.8)]"
                    : "border-[#b8913a]/20 hover:border-[#b8913a]/55 opacity-70 hover:opacity-100"
                    }`}
                >
                  <Image
                    src={img.image}
                    alt={imageAlt(img, i)}
                    fill
                    sizes="(max-width: 640px) 20vw, 80px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
            </div>

            {/* Ivory mat with a gold hairline around the photo */}
            <div className="flex-1 min-w-0 rounded-[2rem] bg-[#fffdf8] p-2 md:p-3 ring-1 ring-[#b8913a]/25 shadow-[0_40px_80px_-40px_rgba(60,45,20,0.55)]">
              <div className="relative aspect-square w-full bg-[#f7f2e7] rounded-[1.5rem] overflow-hidden group">
                <ImageMagnifier src={mainImage} alt={imageAlt(images[selectedImage], selectedImage)} />
                {product.discount_precent && (
                  <span className="np-badge absolute top-4 left-4 z-10">
                    Save {parseInt(product.discount_precent)}%
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* INFO SECTION */}
          <div className="flex flex-col">
            <div className="space-y-5 flex-1">
              {/* Badges */}
              <div className="flex flex-wrap gap-2">
                <span className="np-chip">
                  <Leaf size={13} strokeWidth={1.8} /> 100% Natural, Nothing Added
                </span>
                <span className="np-chip">
                  <Award size={13} strokeWidth={1.8} /> FSSAI Certified
                </span>
              </div>

              {/* Name & Details */}
              <div>
                <h1 className="np-display text-3xl sm:text-4xl lg:text-5xl mb-5">
                  {product.name}
                </h1>

                {/* Rating */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mb-5">
                   <div className="flex items-center gap-1.5 px-3 py-1 bg-[#f3e6c2]/75 ring-1 ring-[#b8913a]/25 rounded-full">
                      <Star size={15} className="text-[#b8913a] fill-[#b8913a]" />
                      <span className="text-sm font-bold tabular-nums text-[#8a6820]">
                        {ratingValue}
                      </span>
                    </div>
                    <div className="h-5 w-px bg-[#b8913a]/30"></div>
                    <button
                      type="button"
                      onClick={openReviews}
                      className="py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1b4d23] underline decoration-[#b8913a]/60 underline-offset-4 cursor-pointer hover:text-[#8a6820] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e2c47a]/70 rounded"
                    >
                      {reviewCount} Verified {reviewCount === 1 ? "Review" : "Reviews"}
                    </button>
                </div>

                <p className="np-lead">{product.details}</p>
              </div>

              {/* Price block */}
              <div className="flex flex-wrap items-end gap-x-4 gap-y-1 pt-2">
                <span className="text-4xl md:text-5xl font-bold text-[#1b261b] tracking-[-0.03em] tabular-nums leading-none">
                  ₹{product.price}
                </span>
                {product.max_price && (
                  <span className="line-through decoration-[#b8913a]/60 text-[#a39a85] text-xl md:text-2xl tabular-nums leading-none mb-0.5">
                    ₹{product.max_price}
                  </span>
                )}
              </div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8a7a55]">Inclusive of all taxes</div>

              <div className="np-rule w-full my-7"></div>

              {/* Variants Selector */}
              <div className="space-y-3">
                 <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6b5a35]">Select Size</span>
                 </div>
                 <div className="flex flex-wrap gap-2.5">
                    <button className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-[#12201a] text-[#f3e6c2] text-[13px] font-semibold tracking-[0.04em] ring-1 ring-[#e2c47a]/40 shadow-[0_12px_24px_-14px_rgba(18,32,26,0.9)]">
                       <CheckCircle2 size={14} className="text-[#e2c47a]" />
                       {product.size}
                    </button>
                    {/* Real <Link>s so the size variants are crawlable and pass
                        relevance between the 500 ml and 1 L pages. */}
                    {variants.map(v => (
                       <Link
                         key={v.id}
                         href={`/products/${generateSlug(v.name)}`}
                         title={`Buy ${v.name}`}
                         className="inline-flex items-center min-h-[44px] px-5 py-2.5 rounded-full border border-[#b8913a]/35 bg-[#fffdf8] text-[13px] font-semibold tracking-[0.04em] text-[#526050] hover:border-[#b8913a] hover:bg-[#f3e6c2]/40 hover:text-[#1b261b] transition"
                       >
                         {v.size}
                       </Link>
                    ))}
                 </div>
              </div>

              {/* Delivery Estimate */}
              <div className="flex flex-col sm:flex-row gap-4 mt-6">
                 <div className="np-panel flex-1 flex items-center gap-4 p-4">
                    <div className="np-medallion w-11 h-11">
                      <Truck size={18} strokeWidth={1.7} />
                    </div>
                    <div>
                       <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8a7a55]">Delivery by</div>
                       <div className="text-[15px] font-semibold text-[#1b261b]">{deliveryDate}</div>
                    </div>
                 </div>
              </div>

              {/* Quantity */}
              <div className="pt-2 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div className="inline-flex items-center gap-1 p-1.5 rounded-full bg-[#fffdf8] ring-1 ring-[#b8913a]/30">
                  <button
                    onClick={() => handleQuantityChange(-1)}
                    className="w-11 h-11 flex items-center justify-center rounded-full ring-1 ring-[#b8913a]/30 text-[#1b3324] hover:bg-[#f3e6c2]/50 transition"
                  >
                    <Minus size={16} />
                  </button>
                  <span className="w-12 text-center text-lg font-semibold tabular-nums text-[#1b261b]">{quantity}</span>
                  <button
                    onClick={() => handleQuantityChange(1)}
                    className="w-11 h-11 flex items-center justify-center rounded-full ring-1 ring-[#b8913a]/30 text-[#1b3324] hover:bg-[#f3e6c2]/50 transition"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>

            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-7 mt-7 border-t border-[#b8913a]/20">
              {isInCart ? (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    router.push("/cart");
                  }}
                  className="np-btn-primary np-btn-block flex-1 cursor-pointer"
                >
                  <ShoppingCart size={18} />
                  Go to Cart
                </button>
              ) : (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleAddToCart(product.id);
                  }}
                  className="np-btn-primary np-btn-block flex-1 cursor-pointer"
                >
                  <ShoppingCart size={18} />
                  Add to Cart
                </button>
              )}

              <button
                className="np-btn-outline np-btn-block flex-1 cursor-pointer"
                onClick={handleBuyNow}
              >
                Buy Now
              </button>
            </div>

            {/* Marketplace CTA — for shoppers who would rather check out on
                Amazon. rel="nofollow sponsored" keeps the outbound affiliate
                link from bleeding this page's authority. */}
            {amazonUrl && (
              <a
                href={amazonUrl}
                target="_blank"
                rel="noopener noreferrer nofollow sponsored"
                onClick={handleAmazonClick}
                className="mt-4 w-full flex items-center justify-center gap-2.5 min-h-[48px] py-3.5 px-5 rounded-full border border-[#FF9900]/60 bg-[#FF9900]/[0.08] text-[#232F3E] text-sm font-semibold tracking-[0.01em] hover:bg-[#FF9900]/15 hover:border-[#FF9900] transition active:scale-[0.98]"
              >
                <AmazonMark className="h-5 w-5 shrink-0" />
                Buy on Amazon
                <ExternalLink size={16} className="opacity-60" />
              </a>
            )}

            {/* Ghee is a considered buy: people want to ask about the cow,
                the smell, the grain, delivery to their pin code. A chat
                started here already names the product they are looking at. */}
            <a
              href={whatsappUrl(`Hi NavPrana, I have a question about ${product.name} (₹${Math.round(Number(product.price))}).`)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackWhatsAppClick("product_page", { product_id: String(product.id) })}
              className="mt-3 w-full flex items-center justify-center gap-2.5 min-h-[48px] py-3.5 px-5 rounded-full border border-[#25D366]/70 bg-[#25D366]/[0.08] text-[#128C7E] text-sm font-semibold tracking-[0.01em] hover:bg-[#25D366]/15 hover:border-[#25D366] transition active:scale-[0.98]"
            >
              <WhatsAppIcon className="h-5 w-5 shrink-0" />
              Questions? Ask us on WhatsApp
            </a>

            <StickyCartBar
              product={product}
              isInCart={isInCart}
              onAddToCart={() => handleAddToCart(product.id)}
              onGoToCart={() => router.push("/cart")}
              onBuyNow={handleBuyNow}
            />
          </div>
        </div>

        {/* Trust Badges Full Width */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-5 mt-12 md:mt-16">
          {trustBadges.map((badge, idx) => {
            const Badge = badge.href ? Link : "div";
            return (
            <Badge key={idx} {...(badge.href ? { href: badge.href } : {})} className="np-card np-card-hover flex items-center gap-5 p-6">
              <div className="np-medallion w-14 h-14">
                <badge.icon size={22} strokeWidth={1.6} />
              </div>
              <div>
                <div className="text-base md:text-lg font-semibold tracking-tight text-[#1b261b] mb-0.5">
                  {badge.label}
                </div>
                <div className="text-sm text-[#5f6b5c]">
                  {badge.desc}
                </div>
                {badge.href && (
                  <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1b4d23] mt-2">Read return policy →</div>
                )}
              </div>
            </Badge>
            );
          })}
        </div>
        </div>
        </section>

        <ComparisonGrid milk={milkLabel} />

        <ProductGuide milk={milkType(product)} freeShippingThreshold={pricing.free_shipping_threshold} />

        {/* Product Details Accordion Section */}
        <section className="np-surface-alt np-grain py-16 md:py-24 px-4 sm:px-6">
        <div className="container mx-auto max-w-4xl">
           <SectionHeading
             eyebrow="The Details"
             title={
               <>
                 Product <em>Information</em>
               </>
             }
             lead="Everything you need to know about our premium product."
           />

           <div className="space-y-4">
             <Accordion
               title="Detailed Description"
               isOpen={activeAccordion === "description"}
               onClick={() => toggleAccordion("description")}
             >
               {product.description ? (
                 <div className="prose-lg max-w-none prose-p:mb-4 prose-headings:font-semibold prose-headings:text-[#1b261b] text-[#526050]">
                   {product.description}
                 </div>
               ) : (
                 <p>This premium A2 Bilona Ghee is made using the traditional hand-churning method, preserving all natural nutrients and aroma.</p>
               )}
             </Accordion>

             <Accordion
               title="Specifications & Lab Test Reports"
               isOpen={activeAccordion === "specifications"}
               onClick={() => toggleAccordion("specifications")}
             >
                {product?.specifications?.specification ? (
                  <div className="prose-lg max-w-none"
                    dangerouslySetInnerHTML={{
                      __html: product.specifications.specification,
                    }}
                  />
                ) : (
                  <div className="not-prose np-panel p-7 md:p-8 mt-5 text-center flex flex-col items-center">
                    <div className="np-medallion w-14 h-14 mb-4">
                      <Award size={22} strokeWidth={1.6} />
                    </div>
                    <h4 className="text-lg font-semibold tracking-tight text-[#1b261b] mb-2">FSSAI Certified & Lab Tested</h4>
                    <p className="text-[15px] text-[#5f6b5c] leading-relaxed">Our products pass rigorous quality checks to ensure 100% purity and authenticity.</p>
                  </div>
                )}
             </Accordion>
             
             <div id="reviews" ref={reviewsRef} className="scroll-mt-24">
             <Accordion 
               title={`Customer Reviews (${reviewCount})`}
               isOpen={activeAccordion === "reviews"}
               onClick={() => toggleAccordion("reviews")}
             >
                <div className="not-prose pt-6 max-w-2xl mx-auto">
                   {/* Review Stats & List */}
                   <div>
                     <h4 className="np-display text-xl md:text-2xl mb-7 text-center">What our customers say</h4>
                     {reviewCount > 0 ? (
                       <div className="space-y-6">
                         {reviews.map((review, i) => {
                           const body = review.review || review.comment || "";
                           const photos = (review.media || []).filter((m) => m.file);
                           const when = reviewDate(review.created_at);
                           return (
                           <div key={review.id ?? i} className="border-b border-[#b8913a]/15 pb-6 last:border-b-0">
                             <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 mb-2.5">
                               {[1,2,3,4,5].map(s => (
                                 <Star key={s} size={14} className={s <= review.rating ? "text-[#b8913a] fill-[#b8913a]" : "text-[#e8dcc0]"} />
                               ))}
                               {review.variant_size && (
                                 <span className="np-chip ml-1 px-2.5 py-0.5 text-[10px]">
                                   {review.variant_size}
                                 </span>
                               )}
                               {when && <span className="text-xs text-[#8a7a55] ml-1">{when}</span>}
                             </div>
                             {body && <p className="text-[15px] text-[#3d4a3c] leading-relaxed italic">&ldquo;{body}&rdquo;</p>}
                             {photos.length > 0 && (
                               <div className="flex flex-wrap gap-2 mt-3">
                                 {photos.map((m, mi) =>
                                   m.media_type === "video" ? (
                                     <video
                                       key={m.id ?? mi}
                                       src={m.file}
                                       controls
                                       className="w-28 h-28 rounded-xl object-cover ring-1 ring-[#b8913a]/25 bg-black"
                                     />
                                   ) : (
                                     <a
                                       key={m.id ?? mi}
                                       href={m.file}
                                       target="_blank"
                                       rel="noopener noreferrer"
                                       className="relative w-20 h-20 rounded-xl overflow-hidden ring-1 ring-[#b8913a]/25 hover:opacity-90 transition"
                                     >
                                       <Image
                                         src={m.file}
                                         alt={m.alt_text || `Customer photo for ${product.name}`}
                                         fill
                                         sizes="80px"
                                         className="object-cover"
                                       />
                                     </a>
                                   )
                                 )}
                               </div>
                             )}
                             <div className="flex flex-wrap items-center gap-2 mt-3">
                               <span className="text-sm text-[#5f6b5c] font-semibold">- {review.user_name || "Verified Customer"}</span>
                               <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#1b4d23] bg-[#1b4d23]/[0.07] px-2 py-0.5 rounded-full ring-1 ring-[#1b4d23]/20 uppercase tracking-[0.14em]">
                                 <CheckCircle2 size={11} /> Verified
                               </span>
                             </div>
                           </div>
                           );
                         })}
                       </div>
                     ) : (
                       <div className="np-panel text-center py-10 px-6 flex flex-col items-center">
                         <div className="np-medallion w-14 h-14 mb-4">
                           <Star size={22} strokeWidth={1.6} />
                         </div>
                         <p className="text-[#1b261b] font-semibold text-lg mb-1">No reviews yet</p>
                         <p className="text-[#5f6b5c]">Check back later for customer reviews!</p>
                       </div>
                     )}
                   </div>
                </div>
             </Accordion>
             </div>
           </div>
        </div>
        </section>
      </main>
    </div>
  );
};

export default ProductDetailsClient;
