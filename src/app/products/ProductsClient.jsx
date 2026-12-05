"use client";

import { Leaf, Award, Heart } from "lucide-react";
import ProductCard from "../../../components/ProductCard";
import PageHero from "../../../components/premium/PageHero";
import SectionHeading from "../../../components/premium/SectionHeading";
import { useDispatch, useSelector } from "react-redux";
import { fetchProducts } from "@/redux/features/product";
import { useEffect } from "react";
import { addToCart, getCart } from "@/redux/features/cartSlice";
import { trackAddToCart } from "@/lib/meta-pixel";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

const ProductsClient = ({ initialProducts = [] }) => {
  const dispatch = useDispatch();
  const { list: reduxProducts, loading, error } = useSelector((state) => state.product);
  const { items: cartItems } = useSelector((state) => state.cart);
  const router = useRouter();

  // Server-fetched products render immediately (SEO/AEO: content is in the
  // initial HTML); Redux list takes over once hydrated for cart interactions.
  const products = reduxProducts.length > 0 ? reduxProducts : initialProducts;

  useEffect(() => {
    if (reduxProducts.length === 0) {
      dispatch(fetchProducts());
    }
  }, [dispatch, reduxProducts.length]);

  const handleAddToCart = (productId) => {
    // No login wall — signed-out shoppers build a local cart and convert it
    // during guest checkout. The guest branch of the addToCart thunk needs
    // productDetail; without it the dispatch is rejected outright.
    const productObj = products.find((p) => p.id === productId);
    dispatch(
      addToCart({
        product: productId,
        quantity: 1,
        productDetail: productObj,
      }),
    )
      .unwrap()
      .then(() => {
        toast.success("Product added to cart");
        dispatch(getCart());
        // 📊 Meta Pixel — AddToCart
        trackAddToCart(productObj, 1);
      })
      .catch((err) => {
        toast.error(err);
      });
  };

  // Straight to checkout, adding the product first unless it is already in the
  // cart — adding a second time would only bump the quantity. Mirrors
  // handleBuyNow on the product detail page so both routes behave alike.
  const handleBuyNow = async (productId) => {
    const productObj = products.find((p) => p.id === productId);
    const alreadyInCart = cartItems.some((item) => item.product === productId);

    try {
      if (!alreadyInCart) {
        await dispatch(
          addToCart({ product: productId, quantity: 1, productDetail: productObj }),
        ).unwrap();
        dispatch(getCart());
        trackAddToCart(productObj, 1);
      }
      router.push("/checkout");
    } catch (err) {
      toast.error(
        typeof err === "string" ? err : "Something went wrong. Please try again.",
      );
    }
  };

  return (
    <div className="np-page">
      {/* Header */}
      <PageHero
        tone="dark"
        eyebrow="Our Collection"
        title={
          <>
            Buy Pure A2 Desi <em>Cow &amp; Buffalo Bilona Ghee</em>
          </>
        }
        lead="Four sizes across two milk types — A2 desi cow ghee from indigenous breeds, and A2 buffalo ghee from native breed buffaloes. Every jar is hand-churned using the traditional bilona method in the Chambal valley of Madhya Pradesh."
      >
        <div className="flex flex-wrap justify-center gap-2">
          {[
            { icon: Leaf, label: "100% Natural" },
            { icon: Award, label: "Premium Quality" },
            { icon: Heart, label: "Made with Love" },
          ].map((item, idx) => (
            <span key={idx} className="np-chip">
              <item.icon size={13} strokeWidth={1.8} />
              {item.label}
            </span>
          ))}
        </div>
      </PageHero>

      <main>
        {/* Products Grid */}
        <div className="np-surface py-14 md:py-20 px-4 sm:px-6">
          <section className="container mx-auto max-w-6xl grid md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-7">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                size="sm"
                isInCart={cartItems.some((item) => item.product === product.id)}
                onAddToCart={handleAddToCart}
                onBuyNow={handleBuyNow}
              />
            ))}
          </section>
        </div>

        {/* Why Choose */}
        <section className="np-surface-dark np-on-dark np-grain overflow-hidden py-16 md:py-24 px-4 sm:px-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[500px] rounded-full bg-[#e2c47a]/10 blur-3xl"
          />
          <div className="relative container mx-auto max-w-6xl">
            <SectionHeading
              eyebrow="The NavPrana Promise"
              title={
                <>
                  Why Choose <em>Our Ghee?</em>
                </>
              }
            />
            <div className="grid md:grid-cols-3 gap-5 md:gap-6">
              {[
                {
                  icon: Leaf,
                  title: "100% Natural",
                  desc: "No chemicals, preservatives, or artificial additives. Pure nature in every drop.",
                },
                {
                  icon: Award,
                  title: "Traditional Methods",
                  desc: "Crafted using age-old bilona method for authentic taste and maximum nutrition.",
                },
                {
                  icon: Heart,
                  title: "Made with Love",
                  desc: "Each batch is prepared with care and dedication by our skilled artisans.",
                },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="np-glass p-7 md:p-8 text-center flex flex-col items-center"
                >
                  <div className="np-medallion np-medallion--dark w-14 h-14 mb-5">
                    <item.icon className="h-5 w-5" strokeWidth={1.6} />
                  </div>
                  <h3 className="np-display text-lg md:text-xl mb-2.5">{item.title}</h3>
                  <p className="text-sm text-[#e9e1cc]/70 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default ProductsClient;
