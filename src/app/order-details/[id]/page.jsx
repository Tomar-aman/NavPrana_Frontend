"use client";

import Link from "next/link";
import Image from "next/image";
import {
  CheckCircle2,
  XCircle,
  Clock,
  MapPin,
  CreditCard,
  Download,
  ShoppingBag,
  Truck,
  IndianRupee,
  AlertTriangle,
  CheckCircle,
  ArrowLeft,
  Home,
  ExternalLink,
  RotateCcw,
  PenLine,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { orderDetail } from "@/redux/features/orderSlice";
import OrderProgress from "../../../../components/OrderProgress";
import { getInvoice } from "@/redux/features/invoiceSlice";
import PrivateRoute from "../../../../components/PrivateRoute";
import AddReviewModal from "../../../../components/AddReviewModal";
import NavPranaLoader from "../../../../components/NavPranaLoader";
import PageHero from "../../../../components/premium/PageHero";

/* ---------------- STATUS CONFIG ---------------- */
// color / iconColor are visual tints only: forest for done, deep red for
// cancelled or failed, gold-deep for anything still in motion.
const STATUS_CONFIG = {
  Accepted: {
    icon: CheckCircle,
    color: "bg-[#f3e6c2]/70",
    iconColor: "text-[#8a6820]",
    message: "Your order has been accepted and will be processed shortly.",
  },
  Paid: {
    icon: IndianRupee,
    color: "bg-[#1b4d23]/10",
    iconColor: "text-[#1b4d23]",
    message: "Your payment was successful.",
  },
  Delivered: {
    icon: CheckCircle2,
    color: "bg-[#1b4d23]/10",
    iconColor: "text-[#1b4d23]",
    message: "Your order has been delivered.",
  },
  Processing: {
    icon: Clock,
    color: "bg-[#f3e6c2]/70",
    iconColor: "text-[#8a6820]",
    message: "Your order is being processed.",
  },
  Pending: {
    icon: Clock,
    color: "bg-[#f3e6c2]/70",
    iconColor: "text-[#8a6820]",
    message: "Your payment is pending.",
  },
  Shipped: {
    icon: Truck,
    color: "bg-[#f3e6c2]/70",
    iconColor: "text-[#8a6820]",
    message: "Your order has been shipped.",
  },
  Failed: {
    icon: AlertTriangle,
    color: "bg-[#9f2d20]/10",
    iconColor: "text-[#9f2d20]",
    message: "Payment failed. Please try again.",
  },
  Cancelled: {
    icon: XCircle,
    color: "bg-[#9f2d20]/10",
    iconColor: "text-[#9f2d20]",
    message: "This order was cancelled.",
  },
  Returned: {
    icon: RotateCcw,
    color: "bg-[#f3e6c2]/70",
    iconColor: "text-[#8a6820]",
    message: "This order was returned to us.",
  },
};

// The guard sits outside the component that loads the order, so a signed-out
// visitor (say, from the "View Your Order" button in an email) is sent to sign
// in instead of the fetch failing and the page rendering empty.
export default function Page() {
  return (
    <PrivateRoute>
      <OrderDetails />
    </PrivateRoute>
  );
}

function OrderDetails() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { orderDetail: orderData, detailLoading } = useSelector(
    (state) => state.order,
  );
  const { loading } = useSelector((state) => state.invoice);
  const [showReviewModal, setShowReviewModal] = useState(false);

  useEffect(() => {
    if (id) dispatch(orderDetail(id));
  }, [id, dispatch]);

  const handleDownload = async () => {
    const res = await dispatch(getInvoice(id)).unwrap();
    if (res?.invoice_url) window.open(res.invoice_url, "_blank");
  };

  if (detailLoading) {
    return <NavPranaLoader />;
  }

  if (!orderData) {
    return (
      <div className="np-page">
        <PageHero
          tone="light"
          size="sm"
          eyebrow="Your Order"
          title="Order not found"
          lead={<>We couldn&apos;t find this order on your account.</>}
        >
          <Link href="/order" className="np-btn-primary np-btn-sm">
            View your orders
          </Link>
        </PageHero>
      </div>
    );
  }

  const statusUI =
    STATUS_CONFIG[orderData.status_display] || STATUS_CONFIG.Processing;
  const StatusIcon = statusUI.icon;

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  return (
    <div className="np-page">
      <PageHero
        tone="light"
        size="sm"
        eyebrow="Your Order"
        title={
          <>
            Order <em>Details</em>
          </>
        }
        lead={statusUI.message}
      >
        {/* Back */}
        <Link
          href="/order"
          className="np-btn-outline np-btn-sm"
        >
          <ArrowLeft size={15} /> Back to Orders
        </Link>
      </PageHero>

      <main className="np-surface px-4 sm:px-6 py-10 md:py-14">
        <div className="max-w-4xl mx-auto">
          {/* Order Meta */}
          <div className="np-card p-5 sm:p-6 mb-5 flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
            <div className="flex items-center gap-4 min-w-0">
              {/* Status mark */}
              <div
                className={`w-12 h-12 shrink-0 ${statusUI.color} rounded-full ring-1 ring-[#b8913a]/30 flex items-center justify-center`}
              >
                <StatusIcon className={`w-5 h-5 ${statusUI.iconColor}`} strokeWidth={1.8} />
              </div>
              <div className="min-w-0">
                <p className="np-label mb-1">
                  Order ID
                </p>
                <p className="text-sm font-semibold tracking-[0.04em] text-[#8a6820] break-all">
                  {orderData.transaction_id}
                </p>
              </div>
            </div>
            <div className="border-t border-[#b8913a]/15 pt-4 sm:border-t-0 sm:pt-0 sm:border-l sm:pl-6 sm:text-right shrink-0">
              <p className="np-label mb-1">
                Order Date
              </p>
              <p className="text-sm font-medium text-[#1b261b]">
                {formatDate(orderData.created_at)}
              </p>
            </div>
          </div>

          {/* Order Progress */}
          <div className="np-card p-5 sm:p-7 mb-5 overflow-x-auto">
            <h2 className="np-display text-lg md:text-xl">Order Status</h2>
            <OrderProgress status={orderData.status_display} />
          </div>

          {/* Shipment Tracking */}
          {orderData.awb_number && (
            <div className="np-card p-5 sm:p-6 mb-5">
              <div className="flex items-center gap-3 mb-4">
                <span className="np-medallion w-10 h-10">
                  <Truck size={16} strokeWidth={1.7} />
                </span>
                <h3 className="np-display text-base md:text-lg">Shipment Tracking</h3>
              </div>

              <div className="sm:ml-13 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
                <div className="min-w-0">
                  <p className="np-label mb-1">
                    {orderData.courier_label}
                  </p>
                  <p className="text-sm font-semibold tracking-[0.04em] text-[#8a6820] break-all">
                    AWB: {orderData.awb_number}
                  </p>
                </div>

                {orderData.tracking_url && (
                  <a
                    href={orderData.tracking_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="np-btn-primary np-btn-sm justify-center shrink-0"
                  >
                    Track on {orderData.courier_label}
                    <ExternalLink size={13} />
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Address + Payment */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
            {/* Address */}
            <div className="np-card p-5 sm:p-6">
              <div className="flex items-center gap-3 mb-4">
                <span className="np-medallion w-10 h-10">
                  <MapPin size={16} strokeWidth={1.7} />
                </span>
                <h3 className="np-display text-base md:text-lg">Delivery Address</h3>
              </div>
              <div className="text-[13px] leading-relaxed space-y-0.5 sm:ml-13">
                <p className="font-medium text-[#1b261b]">
                  {orderData.address.address_line1}
                </p>
                {orderData.address.address_line2 && (
                  <p className="text-[#5f6b5c]">
                    {orderData.address.address_line2}
                  </p>
                )}
                <p className="text-[#5f6b5c]">
                  {orderData.address.city}, {orderData.address.state} –{" "}
                  {orderData.address.postal_code}
                </p>
                <p className="text-[#5f6b5c]">
                  {orderData.address.country}
                </p>
              </div>
            </div>

            {/* Payment */}
            <div className="np-card p-5 sm:p-6">
              <div className="flex items-center gap-3 mb-4">
                <span className="np-medallion w-10 h-10">
                  <CreditCard size={16} strokeWidth={1.7} />
                </span>
                <h3 className="np-display text-base md:text-lg">Payment Details</h3>
              </div>
              <div className="text-[13px] leading-relaxed space-y-0.5 sm:ml-13">
                <p className="font-medium text-[#1b261b]">
                  {orderData.latest_transaction?.payment_method || "Cash on Delivery"}
                </p>
                {orderData.latest_transaction?.bank_reference && (
                  <p className="text-[#5f6b5c] break-all">
                    Ref: {orderData.latest_transaction.bank_reference}
                  </p>
                )}
              </div>

              <div
                className={`np-chip mt-4 sm:ml-13 gap-1.5 py-1 px-2.5 ${
                  orderData.payment_status_display === "Paid"
                    ? "border-[#1b4d23]/30 bg-[#1b4d23]/[0.07] text-[#1b4d23]"
                    : orderData.payment_status_display === "Pending"
                    ? "border-[#8a6820]/35 bg-[#f3e6c2]/50 text-[#8a6820]"
                    : "border-[#9f2d20]/30 bg-[#9f2d20]/[0.06] text-[#9f2d20]"
                }`}
              >
                {orderData.payment_status_display === "Paid" ? (
                  <CheckCircle2 size={12} />
                ) : orderData.payment_status_display === "Pending" ? (
                  <Clock size={12} />
                ) : (
                  <XCircle size={12} />
                )}
                Payment {orderData.payment_status_display}
              </div>
            </div>
          </div>

          {/* Items */}
          <div className="np-card p-5 sm:p-7 mb-5">
            <h2 className="np-display text-lg md:text-xl mb-5">Order Items</h2>

            <div className="space-y-3">
              {orderData.items.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-3 sm:gap-4 rounded-2xl bg-[#faf6ee] ring-1 ring-[#b8913a]/15 p-3 sm:p-4"
                >
                  <div className="shrink-0 self-start rounded-2xl bg-[#fffdf8] p-1 ring-1 ring-[#b8913a]/35">
                    <div className="relative w-16 h-16 rounded-xl overflow-hidden">
                      <Image
                        src={item.product.image}
                        alt={item.product.name}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                  </div>

                  <div className="flex-1 min-w-0 self-center">
                    <p className="text-sm font-semibold text-[#1b261b] truncate">
                      {item.product.name}
                    </p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      <span className="text-[11px] text-[#6b5a35] bg-[#fffdf8] ring-1 ring-[#b8913a]/20 px-2.5 py-0.5 rounded-full">
                        Size: {item.product.size}
                      </span>
                      <span className="text-[11px] text-[#6b5a35] bg-[#fffdf8] ring-1 ring-[#b8913a]/20 px-2.5 py-0.5 rounded-full tabular-nums">
                        Qty: {item.quantity}
                      </span>
                    </div>
                  </div>

                  <div className="text-right self-center shrink-0 tabular-nums">
                    {item.product.max_price && (
                      <p className="text-[11px] text-[#8a7a55] line-through">
                        ₹{item.product.max_price * item.quantity}
                      </p>
                    )}
                    <p className="text-sm font-semibold text-[#1b261b]">
                      ₹{item.item_total}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Price Summary */}
            <div className="np-panel mt-5 px-4 sm:px-5 py-1.5 divide-y divide-[#b8913a]/15 text-[13px] tabular-nums">
              <div className="flex justify-between py-2.5">
                <span className="text-[#5f6b5c]">MRP</span>
                <span className="text-[#1b261b]">₹{orderData.total_amount}</span>
              </div>
              <div className="flex justify-between py-2.5 text-[#1b4d23] font-medium">
                <span>Discount</span>
                <span>-₹{orderData.discount_amount}</span>
              </div>
              {orderData.handling_fee > 0 && (
                <div className="flex justify-between py-2.5 text-[#8a6820] font-medium">
                  <span>COD Handling Fee</span>
                  <span>+₹{orderData.handling_fee}</span>
                </div>
              )}
              <div className="flex justify-between items-baseline py-3.5 font-semibold text-[#1b261b]">
                <span className="text-[11px] uppercase tracking-[0.16em] text-[#6b5a35]">Total</span>
                <span className="text-lg font-bold tracking-[-0.01em] text-[#1b261b]">₹{orderData.final_amount}</span>
              </div>
            </div>
          </div>

          {/* Delivered + Review */}
          {orderData.status_display === "Delivered" && (
            <div className="mb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl bg-[#1b4d23]/[0.06] ring-1 ring-[#1b4d23]/15 p-4">
              <div className="flex items-center gap-1.5 text-[#1b4d23] text-xs font-medium">
                <CheckCircle2 size={14} />
                Order delivered successfully
              </div>
              <button
                className="np-btn-primary np-btn-sm justify-center cursor-pointer"
                onClick={() => setShowReviewModal(true)}
              >
                <PenLine size={13} />
                Write Review
              </button>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-3">
            <button
              onClick={handleDownload}
              disabled={
                loading ||
                orderData?.status_display === "Cancelled" ||
                orderData?.status_display === "Failed"
              }
              className="np-btn-primary justify-center cursor-pointer disabled:cursor-not-allowed"
            >
              <Download size={15} />
              {loading ? "Generating..." : "Download Invoice"}
            </button>

            <Link
              href="/products"
              className="np-btn-outline justify-center"
            >
              <ShoppingBag size={15} />
              Continue Shopping
            </Link>
          </div>
        </div>
      </main>

      {/* Review Modal */}
      <AddReviewModal
        isOpen={showReviewModal}
        onClose={() => setShowReviewModal(false)}
        orderId={orderData.transaction_id}
        productName={orderData.items?.[0]?.product?.name || "Product"}
        productImage={orderData.items?.[0]?.product?.image}
        productId={orderData.items?.[0]?.product?.id}
      />
    </div>
  );
}
