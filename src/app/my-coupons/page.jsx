"use client";

import { useEffect, useState } from "react";
import PrivateRoute from "../../../components/PrivateRoute";
import NavPranaLoader from "../../../components/NavPranaLoader";
import { useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import { Tag, Copy, ChevronLeft, Gift } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";
import PageHero from "../../../components/premium/PageHero";

export default function MyCouponsPage() {
  const router = useRouter();
  const { user } = useSelector((state) => state.auth);
  
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchMyCoupons = async () => {
    setLoading(true);
    try {
      const API = (await import("@/services/api")).default;
      const res = await API.get("api/v1/coupon/my-coupons/");
      setCoupons(res.data);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load your coupons");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyCoupons();
  }, []);

  return (
    <PrivateRoute>
      <main className="np-page">
        <PageHero
          tone="light"
          size="sm"
          title={
            <>
              My Coupon <em>Vouchers</em>
            </>
          }
          lead="View, copy, and manage all your lucky spin winning coupons here."
        >
          <div className="flex flex-wrap items-center justify-center gap-3">
            {/* Back Navigation */}
            <Link
              href="/profile"
              className="np-btn-outline np-btn-sm"
            >
              <ChevronLeft size={14} />
              Back to Profile
            </Link>
            <button
              onClick={() => router.push("/spin")}
              className="np-btn-primary np-btn-sm cursor-pointer"
            >
              <Gift size={14} />
              Spin & Win More
            </button>
          </div>
        </PageHero>

        <section className="np-surface px-4 sm:px-6 py-12 md:py-16">
        <div className="max-w-4xl mx-auto space-y-6">

          {/* List/Grid Container */}
          {loading ? (
            <NavPranaLoader />
          ) : coupons.length === 0 ? (
            <div className="np-card p-10 md:p-14 text-center space-y-5">
              <div className="np-medallion w-16 h-16 mx-auto">
                <Tag size={24} strokeWidth={1.5} />
              </div>
              <div className="space-y-2">
                <h3 className="np-display text-xl md:text-2xl">No Coupons Won Yet</h3>
                <p className="text-sm text-[#5f6b5c] leading-relaxed max-w-xs mx-auto">
                  You haven't won any coupons from the Lucky Spin Wheel yet. Try your luck today!
                </p>
              </div>
              <button
                onClick={() => router.push("/spin")}
                className="np-btn-primary np-btn-sm cursor-pointer"
              >
                Go to Spin Wheel
              </button>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-5 md:gap-6">
              {coupons.map((coupon) => {
                const isFree500ml = coupon.coupon_code.startsWith("NAV-FREE500-");
                return (
                  <div
                    key={coupon.id}
                    className={`relative border rounded-[1.5rem] p-6 overflow-hidden flex flex-col justify-between transition-all duration-500 min-h-[180px]
                      ${coupon.is_used
                        ? "border-[#b8913a]/15 bg-[#f2eadb]/60 opacity-75"
                        : coupon.is_expired
                        ? "border-[#9f2d20]/20 bg-[#fffdf8]/70"
                        : "border-[#b8913a]/30 bg-[#fffdf8] shadow-[0_24px_50px_-34px_rgba(60,45,20,0.45)] hover:-translate-y-1 hover:border-[#b8913a]/55 hover:shadow-[0_36px_64px_-34px_rgba(60,45,20,0.55)]"
                      }`}
                  >
                    {/* gold hairline accent */}
                    <div aria-hidden="true" className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#b8913a]/60 to-transparent" />

                    <div className="flex justify-between items-start gap-4">
                      <div className="space-y-2">
                        <span className={`inline-block text-[10px] font-semibold uppercase tracking-[0.16em] px-2.5 py-1 rounded-full
                          ${coupon.is_used
                            ? "bg-[#f2eadb] text-[#8a7a55] ring-1 ring-[#b8913a]/20"
                            : coupon.is_expired
                            ? "bg-[#9f2d20]/10 text-[#9f2d20] ring-1 ring-[#9f2d20]/20"
                            : isFree500ml
                            ? "bg-[#12201a] text-[#f0d790] ring-1 ring-[#e2c47a]/40"
                            : "bg-[#1b4d23]/10 text-[#1b4d23] ring-1 ring-[#1b4d23]/20"
                          }`}
                        >
                          {coupon.is_used ? "Used" : coupon.is_expired ? "Expired" : "Active"}
                        </span>

                        <h3 className="np-display text-lg md:text-xl leading-tight">
                          {isFree500ml
                            ? "Free Buffalo Ghee 500ml"
                            : coupon.discount_type === "percent"
                            ? `${parseInt(coupon.percent)}% OFF Order`
                            : coupon.discount_type === "shipping"
                            ? "Free Shipping On Order"
                            : `₹${parseInt(coupon.amount)} OFF Order`}
                        </h3>
                        
                        <p className="text-[11px] text-[#8a7a55] leading-relaxed">
                          {isFree500ml
                            ? "Requires 500ml ghee product in your checkout cart"
                            : "Can be applied instantly at checkout summary"}
                        </p>
                      </div>

                      {/* Copy code button */}
                      {!coupon.is_used && !coupon.is_expired && (
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(coupon.coupon_code);
                            toast.success("Coupon code copied!");
                          }}
                          className="np-btn-outline np-btn-sm px-3.5 cursor-pointer shrink-0"
                          title="Copy Code"
                        >
                          <Copy size={14} />
                        </button>
                      )}
                    </div>

                    <div className="relative border-t border-dashed border-[#b8913a]/45 mt-5 pt-5 flex flex-wrap justify-between items-center gap-x-3 gap-y-2">
                      {/* Ticket notches, centred on the dashed tear line */}
                      <div aria-hidden="true" className="absolute -top-2.5 -left-[2.125rem] w-5 h-5 bg-[#faf6ee] rounded-full border border-[#b8913a]/30" />
                      <div aria-hidden="true" className="absolute -top-2.5 -right-[2.125rem] w-5 h-5 bg-[#faf6ee] rounded-full border border-[#b8913a]/30" />
                      <div className="text-[11px] font-semibold uppercase tracking-[0.18em] tabular-nums text-[#1b261b] bg-[#f3e6c2]/45 px-3 py-1.5 rounded-lg border border-[#b8913a]/25 select-all break-all">
                        {coupon.coupon_code}
                      </div>
                      <div className="text-[10px] uppercase tracking-[0.14em] text-[#8a7a55]">
                        Expires: {new Date(coupon.end_date).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

        </div>
        </section>
      </main>
    </PrivateRoute>
  );
}
