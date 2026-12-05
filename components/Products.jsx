"use client";
import { Truck, Shield, Star, Heart, Leaf, Award, ArrowRight } from "lucide-react";
import ProductCard from "./ProductCard";
import { useDispatch, useSelector } from "react-redux";
import { addToCart, getCart } from "@/redux/features/cartSlice";
import { fetchProducts } from "@/redux/features/product";
import { trackAddToCart } from "@/lib/meta-pixel";
import { usePricing } from "@/hooks/usePricing";
import { useEffect } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Link from "next/link";

const Products = ({ initialProducts = [] }) => {
  const dispatch = useDispatch();
  const router = useRouter();
  const { list: reduxProducts, loading, error } = useSelector((state) => state.product);
  const { items: cartItems } = useSelector((state) => state.cart);
  const { isAuthenticated } = useSelector((state) => state.auth);
  const { pricing } = usePricing();

  // Server-fetched products render in the initial HTML (this component is a
  // client component, so a Redux-only list meant Googlebot saw an empty grid
  // and the homepage shipped with no product content at all). Redux takes over
  // after hydration so cart state stays live.
  const list = reduxProducts.length > 0 ? reduxProducts : initialProducts;

  useEffect(() => {
    if (reduxProducts.length === 0) {
      dispatch(fetchProducts());
    }
  }, [dispatch, reduxProducts.length]);

  const handleAddToCart = (productId) => {
    // No login wall — signed-out shoppers build a local cart and convert it
    // during guest checkout.
    const productDetail = list.find((p) => p.id === productId);
    dispatch(
      addToCart({
        product: productId,
        quantity: 1,
        productDetail,
      }),
    )
      .unwrap()
      .then(() => {
        toast.success("Product added to cart");
        dispatch(getCart());
        // 📊 Meta Pixel — AddToCart. The /products grid has always reported
        // this and the homepage never did, so adds from the busiest grid on
        // the site were missing from the funnel entirely.
        trackAddToCart(productDetail, 1);
      })
      .catch((err) => {
        toast.error(err);
      });
  };

  // Straight to checkout, adding the product first unless it is already in the
  // cart — adding a second time would only bump the quantity. Mirrors
  // handleBuyNow on the product detail page so both routes behave alike.
  const handleBuyNow = async (productId) => {
    const productDetail = list.find((p) => p.id === productId);
    const alreadyInCart = cartItems.some((item) => item.product === productId);

    try {
      if (!alreadyInCart) {
        await dispatch(
          addToCart({ product: productId, quantity: 1, productDetail }),
        ).unwrap();
        dispatch(getCart());
        trackAddToCart(productDetail, 1);
      }
      router.push("/checkout");
    } catch (err) {
      toast.error(
        typeof err === "string" ? err : "Something went wrong. Please try again.",
      );
    }
  };

  const trustItems = [
    // Quoted from Pricing Settings. This read "above ₹999" while the threshold
    // was ₹599, so the homepage was talking shoppers out of a discount they
    // already qualified for.
    {
      icon: Truck,
      title: "Free Shipping",
      desc: `On orders above ₹${pricing.free_shipping_threshold}`,
    },
    { icon: Shield, title: "Quality Assured", desc: "Lab tested pure desi ghee" },
    { icon: Star, title: "Verified Reviews", desc: "From real customers" },
    { icon: Heart, title: "Bilona Method", desc: "Traditional hand-churned" },
    { icon: Award, title: "FSSAI Certified", desc: "Government approved" },
    { icon: Leaf, title: "100% Natural", desc: "Grass-fed cow & buffalo" },
  ];

  return (
    <section id="products" className="np-surface np-grain py-16 md:py-24 px-4 sm:px-6 lg:px-10 overflow-hidden">
      <div className="container mx-auto max-w-7xl">
        {/* Editorial header: headline left, supporting copy right */}
        <div className="np-reveal grid md:grid-cols-12 gap-6 md:gap-10 items-end mb-10 md:mb-14">
          <div className="md:col-span-7">
            <div className="np-eyebrow np-eyebrow--left">Our Products</div>
            <h2 className="np-display text-3xl sm:text-4xl md:text-5xl">
              Pure Desi <span className="text-gradient">Cow &amp; Buffalo Bilona Ghee</span>
            </h2>
          </div>
          <div className="md:col-span-5 md:pb-3">
            <p className="np-lead mb-6">
              A2 desi cow ghee for light, everyday cooking, and A2 buffalo ghee for
              richer, denser nutrition — both hand-churned using the traditional
              bilona method, with nothing added.
            </p>
            <Link href="/products" className="np-link inline-flex">
              View all products
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        <div className="np-rule mb-12 md:mb-16" />

        {/* Product Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 mb-16 md:mb-24">
          {list.slice(0, 3).map((product) => (
            <div key={product.id} className="np-reveal">
              <ProductCard
                product={product}
                size="lg"
                isInCart={cartItems.some((item) => item.product === product.id)}
                onAddToCart={handleAddToCart}
                onBuyNow={handleBuyNow}
              />
            </div>
          ))}
        </div>

        {/* Trust Indicators — a dark band with gold hairline dividers */}
        <div className="np-reveal np-surface-dark np-on-dark rounded-[2rem] overflow-hidden ring-1 ring-[#c9a148]/25 shadow-[0_40px_80px_-40px_rgba(18,32,26,0.8)]">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 lg:divide-x divide-[#e2c47a]/15">
            {trustItems.map((item, idx) => (
              <div
                key={idx}
                className="flex flex-col items-center text-center gap-3 px-4 py-8 md:py-10"
              >
                <div className="np-medallion np-medallion--dark w-12 h-12">
                  <item.icon size={19} strokeWidth={1.5} />
                </div>
                <div>
                  <h4 className="text-sm md:text-base font-semibold tracking-tight text-[#f7f0de] leading-snug">
                    {item.title}
                  </h4>
                  <p className="text-[11px] tracking-[0.06em] text-[#e9e1cc]/70 mt-1.5 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Products;
