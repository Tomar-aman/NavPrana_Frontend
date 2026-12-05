"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { showLoader } from "@/redux/features/uiSlice";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  Truck,
  Shield,
  Tag,
  CreditCard,
  Wallet,
  Pencil,
  Trash2,
  Home,
  Plus,
  Banknote,
  Zap,
  X,
  ArrowRight,
  RotateCcw,
  MapPin,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import {
  deleteAddress,
  editAddress,
  fetchAddresses,
} from "@/redux/features/addressSlice";
import { getCart } from "@/redux/features/cartSlice";
import { applyCoupon, resetCouponState } from "@/redux/features/couponSlice";
import { createOrder } from "@/redux/features/orderSlice";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import AddressModal from "../../../components/AddressModal";
import { sendAddress } from "@/services/profile/post-profile";
import { toast } from "sonner";
import {
  buildContents,
  getFbCookies,
  savePendingPurchase,
  trackInitiateCheckout,
  trackAddPaymentInfo,
  trackCustomEvent,
} from "@/lib/meta-pixel";
import { useProfile } from "@/Context/ProfileContext";
import { loadCashfreeSdk } from "@/lib/cashfree";
import { clearGuestCart, guestCartSyncPayload } from "@/lib/guestCart";
import { guestCheckoutAPI } from "@/services/auth/guestCheckout";
import { syncCartAPI } from "@/services/cart/syncCart";
import { getAuthToken, setAuthToken } from "@/utils/authToken";
import GuestDetailsForm from "../../../components/GuestDetailsForm";
import PhoneVerifyModal from "../../../components/PhoneVerifyModal";
import PageHero from "../../../components/premium/PageHero";
import { normalizePhone, validateEmail, validatePhone } from "@/lib/validators";
import { calculateShipping, usePricing } from "@/hooks/usePricing";

// Fees used to be hardcoded here, mirroring constants on the backend, and the
// two had drifted apart. They now come from Pricing Settings in the Django
// admin via usePricing() — one number, edited in one place.

// Email and phone are absent here on purpose — validateEmail/validatePhone
// below already report their own "Enter your…" message when empty, and listing
// them twice would let the two wordings drift apart.
const GUEST_REQUIRED = {
  first_name: "Enter your first name",
  address_line1: "Enter your address",
  city: "Enter your city",
  state: "Enter your state",
  postal_code: "Enter your PIN code",
};

const validateGuest = (details, pinStatus) => {
  const errors = {};
  Object.entries(GUEST_REQUIRED).forEach(([field, message]) => {
    if (!String(details[field] || "").trim()) errors[field] = message;
  });
  // An unknown PIN is undeliverable however well the rest reads. A lookup that
  // could not run ("unreachable") is let through — an outage at India Post must
  // not cost us the order.
  if (pinStatus === "not_found") {
    errors.postal_code = "This PIN code does not exist";
  } else if (pinStatus === "loading") {
    errors.postal_code = "Checking PIN code — one moment";
  } else if (details.postal_code && !/^\d{6}$/.test(details.postal_code.trim())) {
    errors.postal_code = "Enter a valid 6-digit PIN code";
  }
  // The very same validators the form runs on blur, so a field can never read
  // as valid there and then be rejected here.
  const emailError = validateEmail(details.email);
  if (emailError) errors.email = emailError;

  const phoneError = validatePhone(details.phone_number);
  if (phoneError) errors.phone_number = phoneError;

  return errors;
};

const Page = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const [couponError, setCouponError] = useState("");

  // Needed for the Meta Pixel Purchase event — the success screens have no
  // access to who the buyer is, so their details are captured here.
  const { profile } = useProfile();

  // Fees as set in the Django admin. Falls back to the shipped defaults for the
  // first render and if the request fails — a total that is briefly stale beats
  // a checkout that will not price at all, and the backend prices the order
  // itself regardless of what is shown here.
  const { pricing } = usePricing();

  // Whether the gap between the two rails is charged to COD or credited to
  // prepaid. Read once here so the arithmetic below and the copy further down
  // can never disagree about which mechanism is live.
  const prepaidDiscountEnabled =
    Boolean(pricing.prepaid_discount_enabled) && pricing.prepaid_discount > 0;

  // What every nudge on this page quotes: what the shopper genuinely saves by
  // not choosing COD, whichever of the two mechanisms is running.
  const prepaidSaving = prepaidDiscountEnabled
    ? pricing.prepaid_discount
    : pricing.cod_handling_fee;

  const { list: address } = useSelector((state) => state.address);
  const { items: cartItems } = useSelector((state) => state.cart);
  const { couponData, success } = useSelector((state) => state.coupon);
  const { createLoading } = useSelector((state) => state.order);
  const [placingOrder, setPlacingOrder] = useState(false);
  // Last chance to win the order onto a prepaid rail — shown once, on the tap
  // that would otherwise have placed a COD order.
  const [showCodIntercept, setShowCodIntercept] = useState(false);
  // COD needs a phone verified on WhatsApp (fake-order guard). The backend
  // refuses the order with `phone_not_verified`; this holds the number to
  // verify, and the order is placed again once it is.
  const [phoneToVerify, setPhoneToVerify] = useState(null);
  // A guest's address id, kept for that retry: by then the guest is signed in,
  // so the guest branch is skipped, and there is no selected saved address.
  const guestAddressId = useRef(null);

  // Signed-in state is read once on mount; a guest becomes signed in only
  // through handleCreateOrder below, which re-renders via setIsGuest.
  const [isGuest, setIsGuest] = useState(false);
  const [guestChecked, setGuestChecked] = useState(false);
  const [guestDetails, setGuestDetails] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone_number: "",
    address_line1: "",
    address_line2: "",
    city: "",
    state: "",
    postal_code: "",
    country: "India",
  });
  const [guestErrors, setGuestErrors] = useState({});
  // Reported by GuestDetailsForm as it resolves the PIN against India Post.
  const [guestPinStatus, setGuestPinStatus] = useState("idle");

  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("upi");
  const [couponCode, setCouponCode] = useState("");
  const [showConfetti, setShowConfetti] = useState(false);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [editAddressData, setEditAddressData] = useState(null);


  const [formData, setFormData] = useState({
    address_line1: "",
    address_line2: "",
    city: "",
    state: "",
    postal_code: "",
    country: "India",
    is_default: false,
  });

  useEffect(() => {
    const signedIn = Boolean(getAuthToken());
    setIsGuest(!signedIn);
    setGuestChecked(true);

    if (signedIn) dispatch(fetchAddresses());
    dispatch(getCart());
  }, [dispatch]);

  // Warm up the Cashfree SDK while the user is still filling in checkout, so
  // the /payment page can open the payment sheet without waiting on a download.
  useEffect(() => {
    loadCashfreeSdk().catch(() => {
      // Offline or blocked — /payment loads it again and handles the failure.
    });
  }, []);

  useEffect(() => {
    if (success && couponData) {
      setShowConfetti(true);
      const t = setTimeout(() => setShowConfetti(false), 2500);
      return () => clearTimeout(t);
    }
  }, [success, couponData]);

  // Product details ride along with the cart response — no catalogue fetch.
  const mergedCartItems = useMemo(
    () => cartItems.map((item) => ({ ...item, product: item.product_detail })),
    [cartItems],
  );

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

  const productDiscount = mrpSubtotal - subtotal;
  const couponDiscount = couponData?.discount_amount || 0;
  const shipping = calculateShipping(
    subtotal,
    pricing,
    Boolean(couponData?.free_shipping),
  );
  const isCod = paymentMethod === "cod";
  // Both rails are priced up front, not just the selected one — the nudges have
  // to be able to quote the other rail's total before the shopper commits, and
  // deriving both from one base keeps `codTotal - prepaidTotal` exactly equal
  // to the saving every piece of copy on the page promises.
  const baseTotal = subtotal + shipping - couponDiscount;
  const codTotal =
    baseTotal + (prepaidDiscountEnabled ? 0 : pricing.cod_handling_fee);
  const prepaidTotal =
    baseTotal - (prepaidDiscountEnabled ? pricing.prepaid_discount : 0);
  const codHandlingFee =
    !prepaidDiscountEnabled && isCod ? pricing.cod_handling_fee : 0;
  const prepaidDiscount =
    prepaidDiscountEnabled && !isCod ? pricing.prepaid_discount : 0;
  const total = isCod ? codTotal : prepaidTotal;

  // 📊 Meta Pixel — InitiateCheckout (fires when cart data is available)
  const hasCartData = mergedCartItems.length > 0 && subtotal > 0;
  useEffect(() => {
    if (hasCartData) {
      trackInitiateCheckout(mergedCartItems, subtotal);
    }
  }, [hasCartData]);

  // 📊 Meta Pixel — AddPaymentInfo is fired from handleCreateOrder, not here.
  // As a [paymentMethod] effect it also fired on mount with the untouched "upi"
  // default, so every checkout visit reported an AddPaymentInfo the shopper
  // never performed and the funnel showed a 100% checkout➜payment rate.

  const handleApplyCoupon = async () => {
    if (!couponCode) {
      setCouponError("Please enter a coupon code");
      return;
    }
    try {
      setCouponError("");
      await dispatch(
        applyCoupon({ order_total: subtotal, coupon_code: couponCode }),
      ).unwrap();
    } catch (err) {
      const message =
        err?.error ||
        Object.values(err || {})?.[0]?.[0] ||
        "Invalid coupon code";
      setCouponError(message);
    }
  };

  useEffect(() => {
    if (success) {
      dispatch({ type: "coupon/resetCouponState" });
    }
  }, [couponCode]);

  // The Place Order tap. A COD shopper gets the prepaid offer put to them once;
  // everyone else — and anyone who has already answered it — goes straight
  // through. `codInterceptSeen` guards against re-asking someone who chose COD
  // anyway and whose order then failed.
  const codInterceptSeen = useRef(false);

  const handlePlaceOrder = () => {
    if (placingOrder) return;
    if (paymentMethod === "cod" && !codInterceptSeen.current) {
      codInterceptSeen.current = true;
      trackCustomEvent("CODInterceptShown", {
        value: codTotal,
        currency: "INR",
        saving: prepaidSaving,
      });
      setShowCodIntercept(true);
      return;
    }
    handleCreateOrder();
  };

  // Taking the offer has to hand the method down explicitly: setPaymentMethod
  // has not landed by the time this runs, so reading it from state here would
  // still place the COD order the shopper just declined.
  const handleAcceptPrepaid = () => {
    setShowCodIntercept(false);
    setPaymentMethod("upi");
    trackCustomEvent("CODInterceptConverted", {
      value: prepaidTotal,
      currency: "INR",
      saving: prepaidSaving,
    });
    handleCreateOrder("upi");
  };

  // Declining is an explicit choice to order on COD, so it places the order.
  const handleDeclinePrepaid = () => {
    setShowCodIntercept(false);
    trackCustomEvent("CODInterceptDismissed", {
      value: codTotal,
      currency: "INR",
    });
    handleCreateOrder("cod");
  };

  // Backing out of the dialog is not that choice — it places nothing and drops
  // the shopper back on checkout. The offer has been made, so the next Place
  // Order tap goes straight through rather than asking a second time.
  const handleDismissIntercept = () => {
    setShowCodIntercept(false);
    trackCustomEvent("CODInterceptClosed", {
      value: codTotal,
      currency: "INR",
    });
  };

  const handleCreateOrder = async (methodOverride) => {
    const method = methodOverride || paymentMethod;
    // The total for the rail actually being ordered on, which is not what
    // `total` holds when the intercept has just switched the shopper to UPI.
    const orderTotal = method === "cod" ? codTotal : prepaidTotal;

    // Guard against a second tap while the first order is still in flight —
    // without this a double-click creates two orders and two payment sessions.
    if (placingOrder) return;

    if (isGuest) {
      const errors = validateGuest(guestDetails, guestPinStatus);
      setGuestErrors(errors);
      if (Object.keys(errors).length > 0) {
        return toast.error("Please complete your details to continue");
      }
    } else if (!selectedAddressId && !guestAddressId.current) {
      return toast.error("Select address");
    }

    setPlacingOrder(true);

    // Guests get an account + address created behind the scenes first, so the
    // order call below is identical for both paths.
    let addressId = selectedAddressId || guestAddressId.current;
    // cartItems from the closure is the pre-sync (local) list, so track the
    // rows the order should actually be built from.
    let orderRows = cartItems;

    if (isGuest) {
      try {
        // Normalised again rather than trusted from the form: the blur that
        // cleans these fields never fires if the shopper submits straight from
        // the phone input with the keyboard.
        const guest = await guestCheckoutAPI({
          ...guestDetails,
          email: String(guestDetails.email || "").trim(),
          phone_number: normalizePhone(guestDetails.phone_number),
        });
        setAuthToken(guest.access);
        addressId = guest.address_id;
        guestAddressId.current = guest.address_id;

        const localItems = guestCartSyncPayload();
        if (localItems.length > 0) {
          orderRows = await syncCartAPI(localItems);
          clearGuestCart();
        }
        dispatch(getCart());
        setIsGuest(false);
      } catch (err) {
        setPlacingOrder(false);
        const data = err?.response?.data;
        if (data?.code === "account_exists") {
          toast.error(data.error);
          return router.push("/signin?next=/checkout");
        }
        return toast.error(
          data?.error || "Could not start checkout. Please check your details.",
        );
      }
    }

    const payload = {
      products: orderRows.map((item) => ({
        product_id: item.product,
        quantity: item.quantity,
      })),
      address_id: addressId,
      coupon_code: couponCode || undefined,
      payment_method: method,
      // Meta Conversions API — the backend fires the server-side Purchase and
      // needs the same browser identifiers the pixel uses, otherwise the two
      // copies of the event cannot be matched to one person. It cannot read
      // these cookies itself (different origin, no credentials), so they go in
      // the payload and get stored on the order.
      ...getFbCookies(),
      event_source_url:
        typeof window !== "undefined" ? window.location.href : undefined,
    };

    // 📊 Meta Pixel — AddPaymentInfo at the moment the method is committed to,
    // with the amount actually payable.
    trackAddPaymentInfo(method, orderTotal);

    // Everything the Purchase event needs, while we still have it. Fields are
    // listed out rather than spread because an address object also carries an
    // `id`, which would otherwise overwrite the customer id Meta matches on.
    // `isGuest` is already false by now for a guest who just got an account,
    // so fall back to the form state instead of branching on the flag.
    const selectedAddress =
      address.find((addr) => addr.id === addressId) || {};
    const buyer = {
      id: profile?.id,
      email: profile?.email || guestDetails.email,
      phone_number: profile?.phone_number || guestDetails.phone_number,
      first_name: profile?.first_name || guestDetails.first_name,
      last_name: profile?.last_name || guestDetails.last_name,
      city: selectedAddress.city || guestDetails.city,
      state: selectedAddress.state || guestDetails.state,
      postal_code: selectedAddress.postal_code || guestDetails.postal_code,
      country: selectedAddress.country || guestDetails.country,
    };

    try {
      dispatch(showLoader());
      const orderData = await dispatch(createOrder(payload)).unwrap();

      // 📊 Meta Pixel — hand the Purchase event off to the success screen.
      // COD used to report value: 0 with no products and no customer, because
      // /cod-success only ever knew the order id.
      savePendingPurchase({
        orderId: orderData.order_id,
        transactionId: orderData.transaction_id,
        value: orderTotal,
        currency: "INR",
        contents: buildContents(orderRows),
        user: buyer,
      });

      if (method === "cod") {
        // Store in sessionStorage as fallback if Redux is lost on refresh
        sessionStorage.setItem("cod_order_id", orderData.order_id);
        sessionStorage.setItem("cod_transaction_id", orderData.transaction_id);
        dispatch({ type: "ui/hideLoader" });
        router.push("/cod-success");
      } else {
        router.push("/payment");
      }
    } catch (err) {
      dispatch({ type: "ui/hideLoader" });
      // Only re-enable on failure — on success we are navigating away, and
      // re-enabling would briefly expose the button again mid-redirect.
      setPlacingOrder(false);
      if (err?.code === "phone_not_verified") {
        setPhoneToVerify(err.phone_number || normalizePhone(guestDetails.phone_number) || "");
        return;
      }
      toast.error(err?.error || err?.message || "Order creation failed. Please try again.");
    }
  };

  const handleOnsubmitAddress = async () => {
    try {
      await sendAddress(formData);
      dispatch(fetchAddresses());
      toast.success("Address added");
      setShowAddressModal(false);
    } catch {
      toast.error("Failed to add address");
    }
  };

  useEffect(() => {
    if (address && address.length > 0 && !selectedAddressId) {
      const defaultAddress = address.find((addr) => addr.is_default);
      if (defaultAddress) {
        setSelectedAddressId(defaultAddress.id);
      } else {
        setSelectedAddressId(address[0].id);
      }
    }
  }, [address, selectedAddressId]);

  useEffect(() => {
    if (editAddressData) {
      setFormData(editAddressData);
    }
  }, [editAddressData]);

  const handleUpdateAddress = async () => {
    try {
      await dispatch(
        editAddress({
          id: editAddressData.id,
          data: {
            address_line1: formData.address_line1,
            address_line2: formData.address_line2,
            city: formData.city,
            state: formData.state,
            postal_code: formData.postal_code,
            country: formData.country,
            is_default: formData.is_default,
          },
        }),
      ).unwrap();
      toast.success("Address updated");
    } catch (err) {
      toast.error("Failed to update address");
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      await dispatch(deleteAddress(id)).unwrap();
      toast.success("Address deleted");
    } catch {
      toast.error("Failed to delete address");
    }
  };

  const isPlacing = placingOrder || createLoading;

  // Order and colour carry the recommendation. COD used to be the only green
  // row on the page, which read as the endorsed choice — green now belongs to
  // the rails we want, and COD is the muted one carrying the price note.
  const paymentOptions = [
    {
      id: "upi",
      label: "UPI",
      sublabel: "GPay, PhonePe, Paytm & any UPI app",
      icon: Wallet,
      color: "np-medallion",
      iconColor: "",
      recommended: true,
      saving: prepaidSaving,
    },
    {
      id: "card",
      label: "Credit / Debit Card",
      sublabel: "All major cards accepted",
      icon: CreditCard,
      color: "np-medallion",
      iconColor: "",
      saving: prepaidSaving,
    },
    {
      id: "cod",
      label: "Cash on Delivery",
      sublabel: "Pay the delivery agent at your door",
      icon: Banknote,
      color: "rounded-full bg-[#f2eadb] ring-1 ring-[#b8913a]/20",
      iconColor: "text-[#8a7a55]",
      note: prepaidDiscountEnabled
        ? `₹${pricing.prepaid_discount} more than paying online`
        : `+₹${pricing.cod_handling_fee} handling fee`,
    },
  ];

  return (
    <div className="np-page">
      {/* Confetti */}
      {showConfetti && (
        <div className="fixed inset-0 pointer-events-none z-50">
          {[...Array(50)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2.5 h-4 rounded-sm"
              style={{
                left: `${Math.random() * 100}%`,
                backgroundColor: ["#b8913a", "#e2c47a", "#2d6e2d", "#f0d790", "#1b4d23"][
                  Math.floor(Math.random() * 5)
                ],
              }}
              initial={{ bottom: -10, opacity: 1 }}
              animate={{ bottom: "110vh", opacity: 0, rotate: Math.random() * 720 }}
              transition={{ duration: Math.random() * 2 + 1.5 }}
            />
          ))}
        </div>
      )}

      <PageHero
        tone="light"
        size="sm"
        eyebrow="Almost There"
        title={<em>Checkout</em>}
      >
        {/* Back */}
        <Link href="/cart" className="np-link inline-flex">
          <ArrowLeft size={14} /> Back to Cart
        </Link>
      </PageHero>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-10 md:pt-14 pb-20">
        <div className="grid lg:grid-cols-3 gap-6 lg:gap-8">
          {/* LEFT SIDE */}
          <div className="lg:col-span-2 space-y-5 md:space-y-6">
            {/* Guests type their details inline; signed-in users pick a
                  saved address. Nothing is gated behind a login page. */}
            {isGuest && guestChecked && (
              <GuestDetailsForm
                values={guestDetails}
                onChange={setGuestDetails}
                errors={guestErrors}
                onPincodeStatus={setGuestPinStatus}
              />
            )}

            {/* Address Section */}
            <div
              className={`np-card p-5 sm:p-6 ${isGuest ? "hidden" : ""
                }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div className="flex items-center gap-3">
                  <div className="np-medallion w-10 h-10">
                    <MapPin size={16} strokeWidth={1.7} />
                  </div>
                  <h2 className="np-display text-lg md:text-xl">Delivery Address</h2>
                </div>
                <button
                  onClick={() => setShowAddressModal(true)}
                  className="np-btn-outline np-btn-sm gap-1.5 cursor-pointer"
                >
                  <Plus size={14} /> Add New
                </button>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                {address.map((addr, index) => (
                  <div
                    key={addr.id}
                    onClick={() => setSelectedAddressId(addr.id)}
                    className={`relative rounded-2xl border p-4 pb-9 cursor-pointer transition-all group
                        ${selectedAddressId === addr.id
                        ? "border-[#b8913a] ring-1 ring-[#b8913a]/40 bg-[#fffdf8] shadow-[0_16px_32px_-24px_rgba(60,45,20,0.5)]"
                        : "border-[#b8913a]/20 bg-[#faf6ee]/60 hover:border-[#b8913a]/45"
                      }
                        ${index === 0 && address.length > 2 ? "sm:col-span-2" : ""}
                      `}
                  >
                    {/* Actions */}
                    <div className="absolute top-2 right-2 flex gap-1.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100 transition">
                      <button
                        className="w-9 h-9 rounded-full flex items-center justify-center bg-[#fffdf8] ring-1 ring-[#b8913a]/30 text-[#6b5a35] hover:bg-[#f3e6c2]/50 transition-colors cursor-pointer"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditAddressData(addr);
                          setShowAddressModal(true);
                        }}
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        className="w-9 h-9 rounded-full flex items-center justify-center bg-[#fffdf8] ring-1 ring-[#9f2d20]/25 text-[#9f2d20] hover:bg-[#9f2d20]/5 transition-colors cursor-pointer"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteAddress(addr.id);
                        }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>

                    <div className="flex items-center min-h-7 pr-20">
                      {addr.is_default && (
                        <span className="np-badge">
                          Default
                        </span>
                      )}
                    </div>

                    <div className="flex gap-3 mt-2">
                      <div className="np-medallion w-8 h-8 mt-0.5">
                        <Home size={14} strokeWidth={1.7} />
                      </div>
                      <div className="min-w-0 text-[13px] leading-relaxed space-y-0.5">
                        <p className="font-semibold text-[#1b261b]">{addr.address_line1}</p>
                        {addr.address_line2 && (
                          <p className="text-[#5f6b5c]">{addr.address_line2}</p>
                        )}
                        <p className="text-[#5f6b5c]">
                          {addr.city}, {addr.state} – {addr.postal_code}
                        </p>
                      </div>
                    </div>

                    {selectedAddressId === addr.id && (
                      <span className="absolute bottom-3 right-4 text-[10px] uppercase tracking-[0.16em] text-[#8a6820] font-semibold">
                        ✓ Selected
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Payment Method */}
            <div className="np-card p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div className="flex items-center gap-3">
                  <div className="np-medallion w-10 h-10">
                    <CreditCard size={16} strokeWidth={1.7} />
                  </div>
                  <h2 className="np-display text-lg md:text-xl">Payment Method</h2>
                </div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#1b4d23] bg-[#1b4d23]/8 ring-1 ring-[#1b4d23]/15 px-3 py-1.5 rounded-full">
                  Save ₹{prepaidSaving} on online payment
                </span>
              </div>
              <div className="space-y-2.5">
                {paymentOptions.map((p) => (
                  <label
                    key={p.id}
                    className={`flex items-center gap-3 p-3.5 sm:p-4 rounded-2xl border cursor-pointer transition ${paymentMethod === p.id && !p.disabled
                      ? "border-[#b8913a] ring-1 ring-[#b8913a]/40 bg-[#fffdf8] shadow-[0_16px_32px_-24px_rgba(60,45,20,0.5)]"
                      : "border-[#b8913a]/20 bg-[#faf6ee]/60 hover:border-[#b8913a]/45"
                      } ${p.disabled ? "opacity-50 cursor-not-allowed" : ""}`}
                  >
                    <input
                      type="radio"
                      className="w-4 h-4 shrink-0 accent-[#1b4d23] cursor-pointer"
                      disabled={p.disabled}
                      checked={paymentMethod === p.id}
                      onChange={() => setPaymentMethod(p.id)}
                    />
                    <div className={`w-9 h-9 ${p.color} flex items-center justify-center shrink-0`}>
                      <p.icon size={15} strokeWidth={1.7} className={p.iconColor} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-sm font-semibold text-[#1b261b]">{p.label}</span>
                        {p.recommended && (
                          <span className="inline-flex items-center gap-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-[#f0d790] bg-[#12201a] ring-1 ring-[#e2c47a]/40 px-2 py-0.5 rounded-full">
                            <Zap size={9} /> Recommended
                          </span>
                        )}
                        {/* The saving is quoted on the prepaid rows themselves,
                            so a shopper who never taps COD still learns that
                            paying online is the cheaper of the two. */}
                        {p.saving > 0 && (
                          <span className="text-[10px] font-semibold text-[#1b4d23] bg-[#1b4d23]/8 px-2 py-0.5 rounded-full">
                            Save ₹{p.saving}
                          </span>
                        )}
                        {p.note && (
                          <span className="text-[10px] font-medium text-[#8a6820] bg-[#f3e6c2]/60 ring-1 ring-[#b8913a]/25 px-2 py-0.5 rounded-full">
                            {p.note}
                          </span>
                        )}
                      </div>
                      {p.sublabel && (
                        <p className="text-[11px] text-[#5f6b5c] mt-1 truncate">
                          {p.sublabel}
                        </p>
                      )}
                    </div>
                  </label>
                ))}
              </div>

              {/* Selecting COD is where the cost of it becomes concrete — and
                  where switching back has to be a single tap, not a scroll
                  back up to a radio button. */}
              {isCod && (
                <div className="mt-4 rounded-2xl border border-[#b8913a]/35 bg-[#f3e6c2]/40 p-4">
                  <p className="text-[13px] font-semibold text-[#1b261b]">
                    Paying online is ₹{prepaidSaving} cheaper
                  </p>
                  <p className="text-xs text-[#6b5a35] mt-1">
                    ₹{prepaidTotal} with UPI instead of ₹{codTotal} on delivery.
                  </p>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("upi")}
                    className="mt-3 inline-flex items-center gap-1.5 min-h-10 text-xs font-semibold text-[#fbf5e6] bg-gradient-to-br from-[#2d6e2d] to-[#173d1d] ring-1 ring-[#e2c47a]/30 shadow-[0_12px_24px_-12px_rgba(23,61,29,0.8)] hover:brightness-110 px-4 py-2 rounded-full transition cursor-pointer"
                  >
                    Switch to UPI & save ₹{prepaidSaving}
                    <ArrowRight size={13} />
                  </button>
                </div>
              )}

              {/* Most COD preference here is about trust, not cash — say the
                  thing that actually answers it. */}
              {!isCod && (
                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[11px] text-[#5f6b5c]">
                  <span className="inline-flex items-center gap-1.5">
                    <Shield size={12} className="text-[#b8913a]" /> 100% secure payment
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <RotateCcw size={12} className="text-[#b8913a]" /> Full refund if cancelled
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Truck size={12} className="text-[#b8913a]" /> Priority dispatch
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT — Order Summary */}
          <div className="np-panel p-5 sm:p-6 sticky top-28 h-fit">
            <div className="np-eyebrow np-eyebrow--left mb-2">Your Order</div>
            <h2 className="np-display text-xl md:text-2xl mb-5">Order Summary</h2>

            {/* Cart Items */}
            <div className="space-y-3 max-h-48 overflow-auto pr-1">
              {mergedCartItems.map((item) => {
                if (!item.product) return null;
                const mrp = Number(item.product.max_price || item.product.price);
                const price = Number(item.product.price);
                const hasDiscount = mrp > price;

                return (
                  <div key={item.id} className="flex gap-3 pb-3 border-b border-[#b8913a]/15 last:border-0 last:pb-0">
                    <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-[#fffdf8] ring-1 ring-[#b8913a]/20 shrink-0">
                      <Image
                        src={item.product.images?.[0]?.image || "/placeholder.png"}
                        fill
                        className="object-cover"
                        alt=""
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-semibold text-[#1b261b] truncate">{item.product.name}</p>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-xs font-semibold tabular-nums text-[#1b261b]">₹{price}</span>
                        {hasDiscount && (
                          <>
                            <span className="text-[10px] tabular-nums text-[#8a7a55] line-through">₹{mrp}</span>
                            <span className="text-[10px] font-semibold text-[#1b4d23]">
                              {parseInt(item.product.discount_precent)}% off
                            </span>
                          </>
                        )}
                      </div>
                      <p className="text-[11px] text-[#5f6b5c] mt-0.5">Qty: {item.quantity}</p>
                    </div>
                    <p className="text-sm font-bold tabular-nums text-[#1b261b] shrink-0 self-center">₹{price * item.quantity}</p>
                  </div>
                );
              })}
            </div>

            {/* Coupon */}
            <div className="mt-5 pt-5 border-t border-[#b8913a]/15">
              <div className="flex items-center gap-1.5 mb-2.5">
                <Tag size={13} className="text-[#b8913a]" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6b5a35]">Apply Coupon</span>
              </div>
              <div className="flex gap-2">
                <input
                  value={couponCode}
                  onChange={(e) => {
                    setCouponCode(e.target.value.toUpperCase());
                    setCouponError("");
                  }}
                  disabled={success}
                  className={`np-input min-w-0 uppercase tracking-[0.08em] ${success ? "cursor-not-allowed" : ""
                    }`}
                  placeholder="Enter coupon"
                />
                {!success ? (
                  <button
                    onClick={handleApplyCoupon}
                    className="np-btn-outline np-btn-sm px-4 shrink-0 cursor-pointer"
                  >
                    Apply
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      dispatch(resetCouponState());
                      setCouponCode("");
                    }}
                    className="np-btn-outline np-btn-sm px-4 shrink-0 cursor-pointer border-[#9f2d20]/40 text-[#9f2d20] hover:bg-[#9f2d20] hover:border-[#9f2d20] hover:text-[#fffdf8]"
                  >
                    Remove
                  </button>
                )}
              </div>
              {couponError && (
                <p className="text-[#9f2d20] text-[11px] mt-2">{couponError}</p>
              )}
              {success && couponData && (
                <p className="text-[#1b4d23] text-[11px] mt-2 font-medium">
                  Coupon <b>{couponData.coupon_code || couponData.code}</b> applied!
                </p>
              )}
            </div>

            {/* Price Summary */}
            <div className="border-t border-[#b8913a]/15 mt-5 pt-4 text-sm space-y-2.5">
              <div className="flex justify-between text-[13px]">
                <span className="text-[#5f6b5c]">MRP Total</span>
                <span className="line-through tabular-nums text-[#8a7a55]">₹{mrpSubtotal}</span>
              </div>
              <div className="flex justify-between text-[13px] text-[#1b4d23] font-medium">
                <span>Product Discount</span>
                <span className="tabular-nums">-₹{productDiscount}</span>
              </div>
              {couponDiscount > 0 && (
                <div className="flex justify-between text-[13px] text-[#1b4d23] font-medium">
                  <span>Coupon Discount</span>
                  <span className="tabular-nums">-₹{couponDiscount}</span>
                </div>
              )}
              <div className="flex justify-between text-[13px]">
                <span className="text-[#5f6b5c]">Shipping</span>
                <span className="tabular-nums text-[#1b261b]">{shipping === 0 ? "Free" : `₹${shipping}`}</span>
              </div>
              {prepaidDiscount > 0 && (
                <div className="flex justify-between text-[13px] text-[#1b4d23] font-medium">
                  <span>Online Payment Discount</span>
                  <span className="tabular-nums">-₹{prepaidDiscount}</span>
                </div>
              )}
              {codHandlingFee > 0 && (
                <div className="flex justify-between text-[13px] text-[#8a6820] font-medium">
                  <span>COD Handling Fee</span>
                  <span className="tabular-nums">+₹{codHandlingFee}</span>
                </div>
              )}
              <div className="flex items-baseline justify-between gap-3 border-t border-[#b8913a]/25 pt-4 mt-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6b5a35]">Total Payable</span>
                <span className="text-3xl font-bold tracking-tight tabular-nums text-[#1b261b]">₹{total}</span>
              </div>
              <p className="text-[11px] text-[#1b4d23] font-semibold bg-[#1b4d23]/8 ring-1 ring-[#1b4d23]/15 rounded-xl px-3 py-2 mt-2">
                {/* Only reductions actually applied to this total belong here.
                    Avoiding the COD fee is a saving against the other rail, not
                    against MRP, so it gets its own line below instead. */}
                You saved ₹{productDiscount + couponDiscount + prepaidDiscount}
              </p>
              {/* The saving has to stay on screen right where the total is
                  read, not only inside the payment block further up. */}
              {isCod ? (
                <button
                  type="button"
                  onClick={() => setPaymentMethod("upi")}
                  className="w-full min-h-10 text-left text-[11px] font-semibold text-[#6b5a35] bg-[#f3e6c2]/60 ring-1 ring-[#b8913a]/35 rounded-xl px-3 py-2 hover:bg-[#f3e6c2] transition cursor-pointer"
                >
                  Pay online instead → ₹{prepaidTotal}, save ₹{prepaidSaving}
                </button>
              ) : (
                <p className="text-[11px] text-[#1b4d23] font-medium bg-[#1b4d23]/8 ring-1 ring-[#1b4d23]/15 rounded-xl px-3 py-2">
                  ✓ ₹{prepaidSaving} saved by paying online
                </p>
              )}
            </div>

            {/* Place Order */}
            <button
              onClick={handlePlaceOrder}
              disabled={isPlacing || mergedCartItems.length === 0}
              className="np-btn-primary np-btn-block px-5 mt-6 cursor-pointer"
            >
              {isPlacing ? "Placing Order..." : `Place Order • ₹${total}`}
            </button>

            <div className="flex justify-center gap-5 mt-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8a7a55]">
              <div className="flex items-center gap-1.5">
                <Shield size={12} className="text-[#b8913a]" /> Secure
              </div>
              <div className="flex items-center gap-1.5">
                <Truck size={12} className="text-[#b8913a]" /> Fast Delivery
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* COD intercept — the last point at which the order can still be won
          onto a prepaid rail. Declining is a plain, unpunished button: the
          shopper who genuinely wants COD must not be trapped here. */}
      {showCodIntercept && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#12201a]/60 backdrop-blur-sm px-4"
          onClick={handleDismissIntercept}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="np-modal relative w-full max-w-sm p-6 sm:p-7"
          >
            <button
              type="button"
              onClick={handleDismissIntercept}
              aria-label="Close"
              className="absolute top-3 right-3 w-10 h-10 rounded-full flex items-center justify-center text-[#8a7a55] ring-1 ring-[#b8913a]/30 hover:bg-[#f3e6c2]/50 hover:text-[#1b261b] transition-colors cursor-pointer"
            >
              <X size={16} />
            </button>

            <div className="np-medallion w-12 h-12 mb-4">
              <Zap size={20} strokeWidth={1.7} />
            </div>

            <h3 className="np-display text-xl md:text-2xl pr-10">
              Save ₹{prepaidSaving} on this order
            </h3>
            <p className="text-[13px] text-[#5f6b5c] leading-relaxed mt-2">
              Pay online now and skip the ₹{prepaidSaving} you would pay extra
              on delivery.
            </p>

            <div className="np-panel mt-5 p-4 space-y-2.5">
              <div className="flex justify-between text-xs">
                <span className="text-[#5f6b5c]">Cash on Delivery</span>
                <span className="line-through tabular-nums text-[#8a7a55]">
                  ₹{codTotal}
                </span>
              </div>
              <div className="flex items-baseline justify-between border-t border-[#b8913a]/20 pt-2.5 text-[#1b4d23]">
                <span className="text-sm font-semibold">Pay online</span>
                <span className="text-xl font-bold tracking-tight tabular-nums">₹{prepaidTotal}</span>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] text-[#5f6b5c]">
              <span className="inline-flex items-center gap-1.5">
                <Shield size={11} className="text-[#b8913a]" /> Secure
              </span>
              <span className="inline-flex items-center gap-1.5">
                <RotateCcw size={11} className="text-[#b8913a]" /> Full refund if
                cancelled
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Truck size={11} className="text-[#b8913a]" /> Priority dispatch
              </span>
            </div>

            <button
              type="button"
              onClick={handleAcceptPrepaid}
              disabled={isPlacing}
              className="np-btn-primary np-btn-block px-5 mt-6 cursor-pointer"
            >
              Pay ₹{prepaidTotal} online <ArrowRight size={15} />
            </button>
            <button
              type="button"
              onClick={handleDeclinePrepaid}
              disabled={isPlacing}
              className="mt-2 w-full min-h-10 text-xs font-medium text-[#5f6b5c] py-2.5 rounded-full hover:bg-[#f3e6c2]/40 hover:text-[#1b261b] transition cursor-pointer disabled:opacity-60"
            >
              No thanks, continue with COD • ₹{codTotal}
            </button>
          </motion.div>
        </div>
      )}

      {/* COD phone verification — verifying places the order straight away. */}
      <PhoneVerifyModal
        isOpen={phoneToVerify !== null}
        initialPhone={phoneToVerify || ""}
        title="Verify your number for COD"
        description="To confirm Cash on Delivery orders, we send an OTP on your WhatsApp. You only do this once."
        onClose={() => setPhoneToVerify(null)}
        onVerified={() => {
          setPhoneToVerify(null);
          handleCreateOrder("cod");
        }}
      />

      {/* Address Modal */}
      {showAddressModal && (
        <AddressModal
          isOpen={showAddressModal}
          isEdit={!!editAddressData}
          formData={formData}
          setFormData={setFormData}
          onClose={() => {
            setShowAddressModal(false);
            setEditAddressData(null);
          }}
          onSubmit={editAddressData ? handleUpdateAddress : handleOnsubmitAddress}
        />
      )}
    </div>
  );
};

export default Page;
