"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";

import { useDispatch, useSelector } from "react-redux";
import { getCart, updateCart, deleteCart } from "@/redux/features/cartSlice";
import { useRouter } from "next/navigation";
import { generateSlug } from "@/utils/slug";
import { calculateShipping, usePricing } from "@/hooks/usePricing";
import PageHero from "../../../components/premium/PageHero";

const getFeaturedImage = (images = []) => {
  return (
    images.find((img) => img.is_feature)?.image ||
    images[0]?.image ||
    "/placeholder.png"
  );
};

const Page = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const { items: cartItems, loading } = useSelector((state) => state.cart);
  const { pricing } = usePricing();

  useEffect(() => {
    dispatch(getCart());
  }, [dispatch]);

  // The cart API now nests the product, so there is no second catalogue fetch
  // to wait on before this page can render.
  const mergedCartItems = useMemo(
    () => cartItems.map((cartItem) => ({
      ...cartItem,
      product: cartItem.product_detail,
    })),
    [cartItems],
  );

  const handleIncrease = (item) => {
    dispatch(updateCart({ cartId: item.id, quantity: item.quantity + 1 }));
  };

  const handleDecrease = (item) => {
    if (item.quantity > 1) {
      dispatch(updateCart({ cartId: item.id, quantity: item.quantity - 1 }));
    }
  };

  const handleDelete = (id) => {
    dispatch(deleteCart(id));
  };

  const subtotal = mergedCartItems.reduce((sum, item) => {
    if (!item.product) return sum;
    return sum + Number(item.product.price) * item.quantity;
  }, 0);

  const mrpSubtotal = mergedCartItems.reduce((sum, item) => {
    if (!item.product) return sum;
    return (
      sum + Number(item.product.max_price || item.product.price) * item.quantity
    );
  }, 0);

  const discountTotal = mrpSubtotal - subtotal;
  // Threshold and charge come from Pricing Settings in the Django admin — this
  // page used to carry its own copy of "> 599 ships free, else ₹50", a third
  // one after the backend's and checkout's.
  const shipping = calculateShipping(subtotal, pricing);
  const total = subtotal + shipping;

  return (
      <div className="np-page">
        <PageHero
          tone="light"
          size="sm"
          eyebrow="Shopping Cart"
          title={
            <>
              Your <em>Cart</em>
              {mergedCartItems.length > 0 && (
                <span className="block sm:inline mt-2 sm:mt-0 sm:ml-3 text-base md:text-lg font-medium tracking-normal text-[#8a7a55]">
                  ({mergedCartItems.length} item{mergedCartItems.length !== 1 ? "s" : ""})
                </span>
              )}
            </>
          }
        />

        <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 md:py-14">
          {/* Empty Cart */}
          {mergedCartItems.length === 0 && !loading ? (
            <div className="np-card px-6 py-12 md:p-14 text-center max-w-xl mx-auto">
              <div className="np-medallion mx-auto w-16 h-16 mb-6">
                <ShoppingBag className="h-6 w-6" strokeWidth={1.6} />
              </div>
              <h2 className="np-display text-2xl md:text-3xl mb-3">Your cart is empty</h2>
              <p className="text-[15px] text-[#5f6b5c] leading-relaxed mb-8">
                Add some products to get started
              </p>
              <Link href="/products" className="inline-block">
                <button className="np-btn-primary cursor-pointer">
                  Browse Products
                </button>
              </Link>
            </div>
          ) : (
            <div className="grid lg:grid-cols-3 gap-6 lg:gap-8">
              {/* Cart Items */}
              <div className="lg:col-span-2 space-y-4">
                {mergedCartItems.map((item) => {
                  if (!item.product) return null;
                  const imageUrl = getFeaturedImage(item.product.images);

                  return (
                    <div
                      key={item.id}
                      className="np-card p-4 sm:p-5 hover:border-[#b8913a]/45"
                    >
                      <div className="flex gap-3.5 sm:gap-5">
                        {/* Image */}
                        <div
                          className="relative w-20 h-20 sm:w-24 sm:h-24 shrink-0 rounded-2xl overflow-hidden bg-[#f7f2e7] ring-1 ring-[#b8913a]/20 cursor-pointer"
                          onClick={() =>
                            router.push(`/products/${generateSlug(item.product.name)}`)
                          }
                        >
                          <Image
                            src={imageUrl}
                            alt={item.product.name}
                            fill
                            sizes="96px"
                            className="object-cover"
                          />
                          {item.product.discount_precent && (
                            <span className="absolute top-1.5 left-1.5 bg-[#12201a] text-[#f0d790] ring-1 ring-[#e2c47a]/40 text-[9px] font-semibold tracking-[0.06em] px-1.5 py-0.5 rounded-full">
                              {parseInt(item.product.discount_precent)}%
                            </span>
                          )}
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between gap-2">
                            <div className="min-w-0 pt-0.5">
                              <h3
                                className="text-[15px] font-semibold tracking-tight text-[#1b261b] truncate cursor-pointer hover:text-[#8a6820] transition-colors"
                                onClick={() =>
                                  router.push(`/products/${generateSlug(item.product.name)}`)
                                }
                              >
                                {item.product.name}
                              </h3>
                              <p className="text-[11px] uppercase tracking-[0.14em] text-[#8a7a55] mt-1">
                                Size: <span className="font-semibold text-[#1b261b]">{item.product.size}</span>
                              </p>
                            </div>
                            <button
                              onClick={() => handleDelete(item.id)}
                              className="-mt-1.5 -mr-1.5 w-10 h-10 shrink-0 rounded-full flex items-center justify-center text-[#8a7a55] hover:text-[#9f2d20] hover:bg-[#9f2d20]/5 transition-colors cursor-pointer"
                            >
                              <Trash2 size={15} strokeWidth={1.7} />
                            </button>
                          </div>

                          <div className="flex items-center justify-between gap-2 mt-3">
                            {/* Quantity */}
                            <div className="flex items-center gap-0.5 rounded-full ring-1 ring-[#b8913a]/30 bg-[#fffdf8] p-0.5">
                              <button
                                onClick={() => handleDecrease(item)}
                                className="w-10 h-10 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-[#1b3324] hover:bg-[#f3e6c2]/50 transition-colors cursor-pointer"
                              >
                                <Minus size={13} />
                              </button>
                              <span className="min-w-[1.75rem] text-center text-sm font-semibold tabular-nums text-[#1b261b]">{item.quantity}</span>
                              <button
                                onClick={() => handleIncrease(item)}
                                className="w-10 h-10 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-[#1b3324] hover:bg-[#f3e6c2]/50 transition-colors cursor-pointer"
                              >
                                <Plus size={13} />
                              </button>
                            </div>

                            {/* Price */}
                            <div className="text-right">
                              <p className="text-base sm:text-lg font-bold tracking-tight tabular-nums text-[#1b261b]">
                                ₹{item.product.price * item.quantity}
                              </p>
                              {item.product.max_price && (
                                <p className="text-[11px] tabular-nums text-[#8a7a55] line-through">
                                  ₹{item.product.max_price * item.quantity}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Order Summary */}
              <div className="lg:col-span-1">
                <div className="np-panel p-5 sm:p-6 sticky top-28">
                  <div className="np-eyebrow np-eyebrow--left mb-2">Your Order</div>
                  <h2 className="np-display text-xl md:text-2xl mb-5">Order Summary</h2>

                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-[#5f6b5c]">MRP Total</span>
                      <span className="line-through tabular-nums text-[#8a7a55]">₹{mrpSubtotal}</span>
                    </div>
                    <div className="flex justify-between text-[#1b4d23] font-medium">
                      <span>Discount</span>
                      <span className="tabular-nums">-₹{discountTotal}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#5f6b5c]">Shipping</span>
                      <span className="tabular-nums text-[#1b261b]">
                        {shipping === 0 ? (
                          <span className="text-[#1b4d23] font-medium">Free</span>
                        ) : (
                          `₹${shipping}`
                        )}
                      </span>
                    </div>
                    <div className="border-t border-[#b8913a]/25 pt-4 mt-1 flex items-baseline justify-between gap-3">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6b5a35]">Total</span>
                      <span className="text-3xl font-bold tracking-tight tabular-nums text-[#1b261b]">₹{total}</span>
                    </div>
                  </div>

                  {discountTotal > 0 && (
                    <p className="text-xs text-[#1b4d23] font-semibold bg-[#1b4d23]/8 ring-1 ring-[#1b4d23]/15 rounded-xl px-3 py-2 mt-4">
                      You save ₹{discountTotal}
                    </p>
                  )}

                  <button
                    className="np-btn-primary np-btn-block px-5 mt-6 cursor-pointer"
                    onClick={() => router.push("/checkout")}
                  >
                    Proceed to Checkout
                    <ArrowRight size={15} />
                  </button>

                  <Link href="/products" className="block">
                    <button className="np-btn-outline np-btn-block px-5 mt-3 cursor-pointer">
                      Continue Shopping
                    </button>
                  </Link>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
  );
};

export default Page;
