"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Package,
  Search,
  Eye,
  Calendar,
  ShoppingBag,
  ChevronDown,
  Clock,
  Truck,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Filter,
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
  PenLine,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { getOrder } from "@/redux/features/orderSlice";
import PrivateRoute from "../../../components/PrivateRoute";
import { useSearchParams, useRouter } from "next/navigation";
import AddReviewModal from "../../../components/AddReviewModal";
import PageHero from "../../../components/premium/PageHero";

const Page = () => {
  const dispatch = useDispatch();
  const { fetchLoading, orderList } = useSelector((state) => state.order);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [open, setOpen] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewData, setReviewData] = useState(null);

  const router = useRouter();
  const [currentPage, setCurrentPage] = useState(1);

  const orders = orderList?.results || [];

  useEffect(() => {
    dispatch(getOrder(currentPage));
  }, [dispatch, currentPage]);

  const totalPages = Math.ceil((orderList?.count || 0) / 10);

  const formatDate = (dateStr) =>
    new Date(dateStr).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });

  // Visual tint per status: delivered → forest, cancelled/failed → deep red,
  // everything still in motion → gold-deep.
  const statusStyle = {
    Processing: "border-[#8a6820]/35 bg-[#f3e6c2]/50 text-[#8a6820]",
    Delivered: "border-[#1b4d23]/30 bg-[#1b4d23]/[0.07] text-[#1b4d23]",
    Shipped: "border-[#8a6820]/35 bg-[#f3e6c2]/50 text-[#8a6820]",
    Cancelled: "border-[#9f2d20]/30 bg-[#9f2d20]/[0.06] text-[#9f2d20]",
    Pending: "border-[#8a6820]/35 bg-[#f3e6c2]/50 text-[#8a6820]",
    Accepted: "border-[#8a6820]/35 bg-[#f3e6c2]/50 text-[#8a6820]",
    Failed: "border-[#9f2d20]/30 bg-[#9f2d20]/[0.06] text-[#9f2d20]",
  };

  const statusIcon = {
    Processing: Clock,
    Delivered: CheckCircle2,
    Shipped: Truck,
    Cancelled: XCircle,
    Pending: RefreshCw,
    Accepted: ShieldCheck,
    Failed: AlertTriangle,
  };

  const statusOptions = [
    { value: "all", label: "All Orders", icon: Filter },
    { value: "Processing", label: "Processing", icon: Clock },
    { value: "Delivered", label: "Delivered", icon: CheckCircle2 },
    { value: "Shipped", label: "Shipped", icon: Truck },
    { value: "Cancelled", label: "Cancelled", icon: XCircle },
    { value: "Failed", label: "Failed", icon: AlertTriangle },
    { value: "Accepted", label: "Accepted", icon: ShieldCheck },
  ];

  const currentStatus =
    statusOptions.find((s) => s.value === statusFilter) || statusOptions[0];

  const filteredOrders = orders.filter((order) => {
    const matchesSearch = order.id.toString().includes(searchQuery);
    const matchesStatus =
      statusFilter === "all" || order.status_display === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getPagination = (current, total) => {
    const pages = [];
    if (total <= 6) {
      for (let i = 1; i <= total; i++) pages.push(i);
      return pages;
    }
    pages.push(1);
    if (current > 3) pages.push("...");
    const start = Math.max(2, current - 1);
    const end = Math.min(total - 2, current + 1);
    for (let i = start; i <= end; i++) pages.push(i);
    if (current < total - 3) pages.push("...");
    pages.push(total - 1);
    pages.push(total);
    return [...new Set(pages)];
  };

  return (
    <PrivateRoute>
      <div className="np-page">
        <PageHero
          tone="light"
          size="sm"
          eyebrow="My Orders"
          title={
            <>
              Order <em>History</em>
            </>
          }
        >
          <Link
            href="/products"
            className="np-btn-primary np-btn-sm"
          >
            <ShoppingBag size={15} />
            Continue Shopping
          </Link>
        </PageHero>

        <main className="np-surface px-4 sm:px-6 py-10 md:py-14">
        <div className="max-w-5xl mx-auto">
          {/* Filters */}
          <div className="np-card p-2.5 sm:p-3 mb-6 flex gap-2.5 sm:gap-3">
            <div className="relative flex-1 min-w-0">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#b8913a]" size={15} />
              <input
                className="np-input pl-10 pr-3 text-sm"
                placeholder="Search by order ID"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="relative w-40 sm:w-52 shrink-0">
              <button
                onClick={() => setOpen((p) => !p)}
                className="np-input flex items-center justify-between gap-2 px-3.5 text-sm text-left cursor-pointer"
              >
                <span className="flex items-center gap-2 min-w-0 truncate">
                  <currentStatus.icon size={14} className="shrink-0 text-[#b8913a]" />
                  {currentStatus.label}
                </span>
                <ChevronDown size={14} className="shrink-0 text-[#8a6820]" />
              </button>

              {open && (
                <div className="absolute right-0 z-10 mt-2 w-full min-w-[11rem] np-card p-1.5 overflow-hidden shadow-[0_30px_60px_-24px_rgba(60,45,20,0.5)]">
                  {statusOptions.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => {
                        setStatusFilter(option.value);
                        setOpen(false);
                      }}
                      className={`w-full px-3 py-2.5 flex items-center gap-2 text-sm rounded-xl cursor-pointer text-left transition ${statusFilter === option.value
                        ? "bg-[#12201a] text-[#f3e6c2]"
                        : "text-[#1b261b] hover:bg-[#f3e6c2]/60"
                        }`}
                    >
                      <option.icon size={14} />
                      {option.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Orders */}
          {fetchLoading ? (
            <div className="np-card p-10 md:p-14 text-center">
              <p className="text-sm text-[#5f6b5c]">Loading orders...</p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="np-card p-10 md:p-14 text-center">
              <div className="np-medallion mx-auto w-14 h-14 mb-4">
                <Package className="h-5 w-5" strokeWidth={1.6} />
              </div>
              <p className="text-base font-semibold text-[#1b261b] mb-1">No orders found</p>
              <p className="text-sm text-[#5f6b5c]">
                Try adjusting your filters or search query
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => {
                const Icon = statusIcon[order.status_display];

                return (
                  <div
                    key={order.id}
                    className="np-card p-4 sm:p-6 hover:border-[#b8913a]/50"
                  >
                    {/* Top Row */}
                    <div className="flex justify-between items-start gap-3">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 min-w-0">
                        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8a6820]">
                          ORD - {order.id}
                        </span>
                        <span
                          className={`np-chip gap-1.5 py-1 px-2.5 ${statusStyle[order.status_display] || ""
                            }`}
                        >
                          {Icon && <Icon size={11} />}
                          {order.status_display}
                        </span>
                      </div>
                      <p className="text-base sm:text-lg font-semibold tabular-nums tracking-[-0.01em] text-[#1b261b] shrink-0">
                        ₹{order.final_amount}
                      </p>
                    </div>

                    {/* Date */}
                    <p className="text-[11px] text-[#8a7a55] flex items-center gap-1.5 mt-2 mb-4">
                      <Calendar size={11} className="text-[#b8913a]" />
                      Ordered on {formatDate(order.created_at)}
                    </p>

                    {/* Product + View */}
                    <div className="flex justify-between items-center gap-3 border-t border-[#b8913a]/15 pt-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="shrink-0 rounded-xl bg-[#faf6ee] p-1 ring-1 ring-[#b8913a]/35">
                          <img
                            src={order.first_product_image}
                            alt="Product"
                            className="w-12 h-12 rounded-lg object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[#1b261b] truncate">
                            {order.first_product_name ||
                              order.items?.[0]?.product?.name ||
                              "Product"}
                          </p>
                          <p className="text-[11px] text-[#8a7a55] mt-0.5">
                            {order.items_count} item(s)
                          </p>
                        </div>
                      </div>

                      <Link
                        href={`/order-details/${order.id}`}
                        className="np-btn-outline np-btn-sm gap-1.5 px-4 shrink-0"
                      >
                        <Eye size={13} />
                        View
                        <ArrowRight size={13} />
                      </Link>
                    </div>

                    {/* Delivered + Review */}
                    {order.status_display === "Delivered" && (
                      <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl bg-[#1b4d23]/[0.06] ring-1 ring-[#1b4d23]/15 p-3.5">
                        <div className="flex items-center gap-1.5 text-[#1b4d23] text-xs font-medium">
                          <CheckCircle2 size={14} />
                          Order delivered successfully
                        </div>
                        <button
                          className="np-btn-primary np-btn-sm justify-center cursor-pointer"
                          onClick={() => {
                            setReviewData({
                              orderId: order.id,
                              productId: order.items?.[0]?.product?.id || order.items?.[0]?.product_id || order.id,
                              productName: order.first_product_name || order.items?.[0]?.product?.name || "Product",
                              productImage: order.first_product_image,
                            });
                            setShowReviewModal(true);
                          }}
                        >
                          <PenLine size={13} />
                          Write Review
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-10 flex-wrap">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => p - 1)}
                className="min-w-10 h-10 px-3 text-sm text-[#1b261b] bg-[#fffdf8] rounded-full ring-1 ring-[#b8913a]/30 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#f3e6c2]/50 transition cursor-pointer"
              >
                ←
              </button>

              {getPagination(currentPage, totalPages).map((page, index) =>
                page === "..." ? (
                  <span
                    key={`dots-${index}`}
                    className="px-1.5 text-xs text-[#8a7a55]"
                  >
                    …
                  </span>
                ) : (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`min-w-10 h-10 px-3 rounded-full text-xs font-semibold tabular-nums transition cursor-pointer ${currentPage === page
                        ? "bg-[#12201a] text-[#f3e6c2] ring-1 ring-[#e2c47a]/40"
                        : "bg-[#fffdf8] text-[#1b261b] ring-1 ring-[#b8913a]/30 hover:bg-[#f3e6c2]/50"
                      }`}
                  >
                    {page}
                  </button>
                ),
              )}

              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => p + 1)}
                className="min-w-10 h-10 px-3 text-sm text-[#1b261b] bg-[#fffdf8] rounded-full ring-1 ring-[#b8913a]/30 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#f3e6c2]/50 transition cursor-pointer"
              >
                →
              </button>
            </div>
          )}

          {reviewData && (
            <AddReviewModal
              isOpen={showReviewModal}
              onClose={() => {
                setShowReviewModal(false);
                setReviewData(null);
              }}
              orderId={reviewData.orderId}
              productId={reviewData.productId}
              productName={reviewData.productName}
              productImage={reviewData.productImage}
            />
          )}
        </div>
        </main>
      </div>
    </PrivateRoute>
  );
};

export default Page;
