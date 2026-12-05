"use client";

import { useEffect, useState } from "react";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Edit2,
  Settings,
  Plus,
  Home,
  Pencil,
  Trash2,
  LogOut,
  Lock,
  Package,
  ChevronRight,
  Tag,
  Copy,
  Check,
  BadgeCheck,
} from "lucide-react";

import { sendAddress } from "@/services/profile/post-profile";
import SettingsTab from "../../../components/SettingsTab";
import AddressModal from "../../../components/AddressModal";
import ChangePasswordModal from "../../../components/ChangePasswordModal";
import EditProfileModal from "../../../components/EditProfileModal";
import { toast } from "sonner";
import { useDispatch, useSelector } from "react-redux";
import {
  deleteAddress,
  editAddress,
  fetchAddresses,
} from "@/redux/features/addressSlice";
import { changePassword } from "@/redux/features/passwordSlice";
import { logout } from "@/redux/features/authSlice";
import { getProfile } from "@/redux/features/profileSlice";
import { useRouter } from "next/navigation";
import PrivateRoute from "../../../components/PrivateRoute";
import NavPranaLoader from "../../../components/NavPranaLoader";
import VerifyOtpModal from "../auth/VerifyOtpModal";
import PhoneVerifyModal from "../../../components/PhoneVerifyModal";
import {
  sendEmailVerificationApi,
  verifyEmailApi,
} from "@/services/auth/emailVerification";

const Page = () => {
  const { data: profile } = useSelector((state) => state.profile);
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState("profile");
  const [coupons, setCoupons] = useState([]);
  const [loadingCoupons, setLoadingCoupons] = useState(false);

  const fetchMyCoupons = async () => {
    setLoadingCoupons(true);
    try {
      const API = (await import("@/services/api")).default;
      const res = await API.get("api/v1/coupon/my-coupons/");
      setCoupons(res.data);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load your coupons");
    } finally {
      setLoadingCoupons(false);
    }
  };

  useEffect(() => {
    if (activeTab === "coupons") {
      fetchMyCoupons();
    }
  }, [activeTab]);
  const [showEditProfileModal, setShowEditProfileModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [editAddressData, setEditAddressData] = useState(null);
  const { list: address, loading } = useSelector((state) => state.address);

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
    dispatch(fetchAddresses());
  }, [dispatch]);

  useEffect(() => {
    if (editAddressData) {
      setFormData(editAddressData);
    }
  }, [editAddressData]);

  const initials =
    profile?.first_name
      ?.split(" ")
      .map((n) => n[0])
      .join("") || "U";

  const phone = profile?.phone_number || "";

  /* ---------- HANDLERS ---------- */

  const handleChangePassword = async () => {
    try {
      await dispatch(
        changePassword({
          old_password: oldPassword,
          new_password: newPassword,
          confirm_password: confirmPassword,
        }),
      ).unwrap();
      toast.success("Password changed successfully");
      setShowPasswordModal(false);
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      toast.error(err);
    }
  };

  const handleOnsubmitAddress = async () => {
    try {
      await sendAddress(formData);
      dispatch(fetchAddresses());
      toast.success("Address added successfully");
      setShowAddressModal(false);
      setFormData({
        address_line1: "",
        address_line2: "",
        city: "",
        state: "",
        postal_code: "",
        country: "India",
        is_default: false,
      });
    } catch (err) {
      toast.error("Failed to add address");
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      await dispatch(deleteAddress(id)).unwrap();
      toast.success("Address deleted");
    } catch (err) {
      toast.error(err?.error || err?.message || "Failed to delete address");
    }
  };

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
      toast.error(err?.error || err?.message || "Failed to update address");
    }
  };

  // A verified phone is what lets the customer place a COD order.
  const [showVerifyPhoneModal, setShowVerifyPhoneModal] = useState(false);

  // Signup no longer asks for an OTP, so the email is verified from here.
  const [showVerifyEmailModal, setShowVerifyEmailModal] = useState(false);
  const [sendingVerification, setSendingVerification] = useState(false);

  const handleStartEmailVerification = async () => {
    if (sendingVerification) return;
    setSendingVerification(true);
    try {
      await sendEmailVerificationApi();
      toast.success("OTP sent to your email");
      setShowVerifyEmailModal(true);
    } catch (err) {
      // 429 means a code went out seconds ago — let them enter that one.
      if (err?.response?.status === 429) {
        setShowVerifyEmailModal(true);
      } else {
        toast.error(err?.response?.data?.message || "Could not send OTP");
      }
    } finally {
      setSendingVerification(false);
    }
  };

  const handleVerifyEmail = async (otp) => {
    try {
      await verifyEmailApi(otp);
      toast.success("Email verified");
      setShowVerifyEmailModal(false);
      dispatch(getProfile());
    } catch (err) {
      toast.error(err?.response?.data?.otp?.[0] || "Invalid OTP");
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    router.replace("/signin");
  };

  /* ---------- RENDER ---------- */

  return (
    <PrivateRoute>
      <div className="np-page">
        {sendingVerification && <NavPranaLoader />}

        {/* ============ HEADER (dark hero) ============ */}
        <section className="relative overflow-hidden np-grain np-surface-dark np-on-dark pt-32 pb-12 md:pt-40 md:pb-16 px-4 sm:px-6">
          {/* soft golden halo behind the member */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-48 left-1/2 -translate-x-1/2 w-[900px] h-[520px] rounded-full blur-3xl bg-[#e2c47a]/12"
          />

          <div className="relative container mx-auto max-w-5xl flex flex-col sm:flex-row items-center gap-6 sm:gap-8 text-center sm:text-left">
            {/* Avatar */}
            <div className="relative shrink-0">
              <div className="rounded-full p-[3px] bg-gradient-to-br from-[#f0d790] via-[#c9a148] to-[#8a6820] shadow-[0_24px_48px_-22px_rgba(226,196,122,0.75)]">
                <div className="rounded-full p-1 bg-[#12201a]">
                <div className="w-24 h-24 md:w-28 md:h-28 rounded-full bg-[radial-gradient(circle_at_30%_25%,#24402d,#12201a)] flex items-center justify-center text-2xl md:text-3xl font-bold overflow-hidden">
                  {profile?.profile_picture ? (
                    <img
                      src={profile.profile_picture}
                      alt="Profile"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="np-numeral">{initials}</span>
                  )}
                </div>
                </div>
              </div>
            </div>

            {/* Name + info */}
            <div className="flex-1 min-w-0">
              <div className="np-eyebrow np-eyebrow--left">My Account</div>
              <h1 className="np-display text-3xl sm:text-4xl md:text-5xl break-words">
                {profile?.first_name} <em>{profile?.last_name}</em>
              </h1>
              <p className="np-lead text-sm md:text-base mt-3 break-all">
                {profile?.email}
              </p>
            </div>

            {/* Edit button */}
            <button
              onClick={() => setShowEditProfileModal(true)}
              className="np-btn-outline np-btn-sm shrink-0 cursor-pointer"
            >
              <Edit2 size={14} /> Edit Profile
            </button>
          </div>

          {/* gold hairline where the hero meets the page */}
          <div aria-hidden="true" className="np-rule absolute inset-x-0 bottom-0" />
        </section>

        <main className="np-surface px-4 sm:px-6 py-10 md:py-14">
        <div className="max-w-5xl mx-auto">

          <div className="flex gap-1 mb-8 p-1.5 rounded-full bg-[#fffdf8] ring-1 ring-[#b8913a]/25 shadow-[0_18px_40px_-30px_rgba(60,45,20,0.45)] w-full sm:w-fit">
            {[
              { key: "profile", label: "Profile", icon: User },
              { key: "coupons", label: "My Coupons", icon: Tag },
              { key: "settings", label: "Settings", icon: Settings },
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`np-tab flex-auto sm:flex-none flex items-center justify-center gap-2 min-h-[42px] px-3 sm:px-5 text-[0.64rem] sm:text-[0.72rem] tracking-[0.08em] sm:tracking-[0.12em] whitespace-nowrap cursor-pointer ${activeTab === key ? "is-active" : ""
                  }`}
              >
                <Icon size={15} className="hidden min-[400px]:block shrink-0" />
                {label}
              </button>
            ))}
          </div>

          {/* ============ PROFILE TAB ============ */}
          {activeTab === "profile" && (
            <div className="grid lg:grid-cols-5 gap-6">

              {/* ---- Personal Information (3 cols) ---- */}
              <div className="lg:col-span-3 np-card p-5 sm:p-6 md:p-8">
                <h2 className="np-display text-xl md:text-2xl mb-6 flex items-center gap-3">
                  <span className="np-medallion w-10 h-10">
                    <User size={16} strokeWidth={1.7} />
                  </span>
                  Personal Information
                </h2>

                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="min-w-0 rounded-2xl bg-[#faf6ee] ring-1 ring-[#b8913a]/15 px-4 py-3.5">
                      <label className="np-label mb-1">
                        First Name
                      </label>
                      <p className="text-[15px] text-[#1b261b] font-medium truncate">
                        {profile?.first_name || "—"}
                      </p>
                    </div>
                    <div className="min-w-0 rounded-2xl bg-[#faf6ee] ring-1 ring-[#b8913a]/15 px-4 py-3.5">
                      <label className="np-label mb-1">
                        Last Name
                      </label>
                      <p className="text-[15px] text-[#1b261b] font-medium truncate">
                        {profile?.last_name || "—"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-2xl bg-[#faf6ee] ring-1 ring-[#b8913a]/15 px-4 py-3.5">
                    <span className="np-medallion w-9 h-9 hidden sm:flex">
                      <Mail size={15} strokeWidth={1.7} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="np-label mb-1">Email Address</p>
                      <p className="text-sm text-[#1b261b] truncate">{profile?.email || "—"}</p>
                    </div>
                    {profile?.email &&
                      (profile.email_verified ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#1b4d23]/[0.08] ring-1 ring-[#1b4d23]/20 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#1b4d23] shrink-0">
                          <BadgeCheck size={13} /> Verified
                        </span>
                      ) : (
                        <button
                          onClick={handleStartEmailVerification}
                          disabled={sendingVerification}
                          className="np-btn-outline np-btn-sm px-4 shrink-0 cursor-pointer disabled:opacity-70"
                        >
                          Verify
                        </button>
                      ))}
                  </div>

                  <div className="flex items-center gap-3 rounded-2xl bg-[#faf6ee] ring-1 ring-[#b8913a]/15 px-4 py-3.5">
                    <span className="np-medallion w-9 h-9 hidden sm:flex">
                      <Phone size={15} strokeWidth={1.7} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="np-label mb-1">Phone Number</p>
                      <p className="text-sm text-[#1b261b] tabular-nums">{phone || "Not added"}</p>
                    </div>
                    {profile?.phone_verified && phone ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#1b4d23]/[0.08] ring-1 ring-[#1b4d23]/20 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#1b4d23] shrink-0">
                        <BadgeCheck size={13} /> Verified
                      </span>
                    ) : (
                      <button
                        onClick={() => setShowVerifyPhoneModal(true)}
                        className="np-btn-outline np-btn-sm px-4 shrink-0 cursor-pointer"
                      >
                        {phone ? "Verify" : "Add"}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* ---- Quick Actions (2 cols) ---- */}
              <div className="lg:col-span-2 space-y-4">
                <div className="np-card overflow-hidden divide-y divide-[#b8913a]/15">
                  <h3 className="np-display text-lg md:text-xl px-5 sm:px-6 pt-6 pb-4">
                    Quick Actions
                  </h3>

                  <button
                    onClick={() => router.push("/order")}
                    className="group w-full flex items-center gap-3.5 px-5 sm:px-6 py-4 hover:bg-[#f3e6c2]/30 transition cursor-pointer"
                  >
                    <span className="np-medallion w-10 h-10">
                      <Package size={16} strokeWidth={1.7} />
                    </span>
                    <span className="flex-1 text-sm font-medium text-[#1b261b] text-left">My Orders</span>
                    <ChevronRight size={16} className="text-[#b8913a] transition-transform group-hover:translate-x-0.5" />
                  </button>

                  <button
                    onClick={() => setShowPasswordModal(true)}
                    className="group w-full flex items-center gap-3.5 px-5 sm:px-6 py-4 hover:bg-[#f3e6c2]/30 transition cursor-pointer"
                  >
                    <span className="np-medallion w-10 h-10">
                      <Lock size={16} strokeWidth={1.7} />
                    </span>
                    <span className="flex-1 text-sm font-medium text-[#1b261b] text-left">Change Password</span>
                    <ChevronRight size={16} className="text-[#b8913a] transition-transform group-hover:translate-x-0.5" />
                  </button>

                  <button
                    onClick={handleLogout}
                    className="group w-full flex items-center gap-3.5 px-5 sm:px-6 py-4 hover:bg-[#9f2d20]/[0.04] transition cursor-pointer"
                  >
                    <span className="w-10 h-10 rounded-full bg-[#9f2d20]/[0.07] ring-1 ring-[#9f2d20]/25 flex items-center justify-center shrink-0 text-[#9f2d20]">
                      <LogOut size={16} strokeWidth={1.7} />
                    </span>
                    <span className="flex-1 text-sm font-medium text-[#9f2d20] text-left">Log Out</span>
                    <ChevronRight size={16} className="text-[#9f2d20]/50 transition-transform group-hover:translate-x-0.5" />
                  </button>
                </div>
              </div>

              {/* ---- Addresses (full width) ---- */}
              <div className="lg:col-span-5 np-card p-5 sm:p-6 md:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                  <h2 className="np-display text-xl md:text-2xl flex items-center gap-3">
                    <span className="np-medallion w-10 h-10">
                      <MapPin size={16} strokeWidth={1.7} />
                    </span>
                    Shipping Addresses
                  </h2>
                  <button
                    onClick={() => setShowAddressModal(true)}
                    className="np-btn-outline np-btn-sm shrink-0 cursor-pointer"
                  >
                    <Plus size={14} />
                    Add New
                  </button>
                </div>

                {address.length === 0 ? (
                  <div className="text-center py-10">
                    <div className="np-medallion w-14 h-14 mx-auto mb-4">
                      <MapPin size={20} strokeWidth={1.6} />
                    </div>
                    <p className="text-sm text-[#5f6b5c]">No addresses added yet</p>
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-4">
                    {address.map((addr) => (
                      <div
                        key={addr.id}
                        onClick={() => setSelectedAddressId(addr.id)}
                        className={`np-card relative p-4 sm:p-5 cursor-pointer group ${selectedAddressId === addr.id
                          ? "border-[#b8913a] ring-1 ring-[#b8913a]/40 bg-[#fffaf0] shadow-[0_24px_50px_-30px_rgba(60,45,20,0.5)]"
                          : "hover:border-[#b8913a]/50"
                          }`}
                      >
                        <div className="flex items-start gap-3">
                          <span className="np-medallion w-10 h-10 hidden sm:flex">
                            <Home size={16} strokeWidth={1.7} />
                          </span>
                          <div className="text-sm min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <p className="font-semibold text-[#1b261b] truncate">
                                {addr.address_line1}
                              </p>
                              {addr.is_default && (
                                <span className="np-badge shrink-0">
                                  Default
                                </span>
                              )}
                            </div>
                            {addr.address_line2 && (
                              <p className="text-[#5f6b5c] truncate mt-1">
                                {addr.address_line2}
                              </p>
                            )}
                            <p className="text-[#5f6b5c] mt-0.5">
                              {addr.city}, {addr.state} – {addr.postal_code}
                            </p>
                          </div>

                          {/* Actions */}
                          <div className="flex gap-1.5 shrink-0">
                            <button
                              className="w-10 h-10 rounded-full bg-[#fffdf8] ring-1 ring-[#b8913a]/30 flex items-center justify-center text-[#6b5a35] hover:text-[#1b261b] hover:ring-[#b8913a]/60 hover:bg-[#f3e6c2]/40 transition cursor-pointer"
                              title="Edit"
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditAddressData(addr);
                                setShowAddressModal(true);
                              }}
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              className="w-10 h-10 rounded-full bg-[#fffdf8] ring-1 ring-[#9f2d20]/25 flex items-center justify-center text-[#9f2d20] hover:ring-[#9f2d20]/50 hover:bg-[#9f2d20]/[0.06] transition cursor-pointer"
                              title="Delete"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteAddress(addr.id);
                              }}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ============ MY COUPONS TAB ============ */}
          {activeTab === "coupons" && (
            <div className="np-card p-5 sm:p-6 md:p-8">
              <h2 className="np-display text-xl md:text-2xl mb-6 flex items-center gap-3">
                <span className="np-medallion w-10 h-10">
                  <Tag size={16} strokeWidth={1.7} />
                </span>
                My Winning Coupons
              </h2>

              {loadingCoupons ? (
                <NavPranaLoader />
              ) : coupons.length === 0 ? (
                <div className="text-center py-10">
                  <div className="np-medallion w-14 h-14 mx-auto mb-4">
                    <Tag size={20} strokeWidth={1.6} />
                  </div>
                  <p className="text-sm text-[#5f6b5c]">No coupons won yet. Go spin the lucky wheel!</p>
                  <button
                    onClick={() => router.push("/spin")}
                    className="np-btn-primary np-btn-sm mt-6 cursor-pointer"
                  >
                    Spin the Wheel
                  </button>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-4">
                  {coupons.map((coupon) => {
                    const isFree500ml = coupon.coupon_code.startsWith("NAV-FREE500-");
                    return (
                      <div
                        key={coupon.id}
                        className={`relative border rounded-2xl p-5 overflow-hidden flex flex-col justify-between transition-all duration-300
                          ${coupon.is_used
                            ? "border-[#b8913a]/15 bg-[#f2eadb]/50 opacity-70"
                            : coupon.is_expired
                            ? "border-[#9f2d20]/25 bg-[#9f2d20]/[0.03]"
                            : "border-[#b8913a]/35 bg-gradient-to-br from-[#fffdf8] to-[#f3e6c2]/60 hover:shadow-[0_24px_50px_-30px_rgba(60,45,20,0.5)] hover:border-[#b8913a]/60"
                          }`}
                      >
                        {/* Coupon Ticket Jagged Border Effect */}
                        <div className="absolute top-1/2 -left-2 -translate-y-1/2 w-4 h-4 bg-[#fffdf8] rounded-full border-r border-[#b8913a]/30 z-10" />
                        <div className="absolute top-1/2 -right-2 -translate-y-1/2 w-4 h-4 bg-[#fffdf8] rounded-full border-l border-[#b8913a]/30 z-10" />

                        <div className="flex justify-between items-start gap-4">
                          <div>
                            <span className={`inline-block text-[10px] font-semibold uppercase tracking-[0.14em] px-2.5 py-1 rounded-full mb-3
                              ${coupon.is_used
                                ? "bg-[#5f6b5c]/10 text-[#5f6b5c]"
                                : coupon.is_expired
                                ? "bg-[#9f2d20]/10 text-[#9f2d20]"
                                : isFree500ml
                                ? "bg-[#f0d790]/60 text-[#8a6820] ring-1 ring-[#b8913a]/40 animate-pulse"
                                : "bg-[#1b4d23]/10 text-[#1b4d23]"
                              }`}
                            >
                              {coupon.is_used ? "Used" : coupon.is_expired ? "Expired" : "Active"}
                            </span>
                            <h3 className="font-semibold text-[#1b261b] text-[15px] tracking-[-0.01em]">
                              {isFree500ml 
                                ? "Free Ghee 500ml" 
                                : coupon.discount_type === "percent" 
                                ? `${parseInt(coupon.percent)}% OFF Entire Order` 
                                : coupon.discount_type === "shipping" 
                                ? "Free Shipping" 
                                : `₹${parseInt(coupon.amount)} OFF`}
                            </h3>
                            <p className="text-[11px] text-[#5f6b5c] mt-1">
                              {isFree500ml ? "Valid when 500ml ghee is in cart" : "No minimum amount required"}
                            </p>
                          </div>

                          {/* Coupon Code Copy Button */}
                          {!coupon.is_used && !coupon.is_expired && (
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(coupon.coupon_code);
                                toast.success("Coupon code copied!");
                              }}
                              className="w-10 h-10 shrink-0 flex items-center justify-center rounded-full bg-[#fffdf8] ring-1 ring-[#b8913a]/30 text-[#6b5a35] hover:text-[#1b261b] hover:ring-[#b8913a]/60 transition cursor-pointer"
                              title="Copy code"
                            >
                              <Copy size={13} />
                            </button>
                          )}
                        </div>

                        <div className="border-t border-dashed border-[#b8913a]/30 mt-4 mb-1 pt-4 flex flex-wrap justify-between items-center gap-2">
                          <div className="font-semibold text-xs tracking-[0.12em] text-[#8a6820] bg-[#f3e6c2]/50 px-3 py-1.5 rounded-full ring-1 ring-[#b8913a]/25 break-all">
                            {coupon.coupon_code}
                          </div>
                          <div className="text-[10px] uppercase tracking-[0.14em] text-[#8a7a55] tabular-nums">
                            Exp: {new Date(coupon.end_date).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ============ SETTINGS TAB ============ */}
          {activeTab === "settings" && (
            <SettingsTab
              onChangePassword={() => setShowPasswordModal(true)}
              onLogout={handleLogout}
            />
          )}

          {/* ============ MODALS ============ */}
          <EditProfileModal
            isOpen={showEditProfileModal}
            onClose={() => setShowEditProfileModal(false)}
            profile={profile}
          />

          {showPasswordModal && (
            <ChangePasswordModal
              isOpen={showPasswordModal}
              oldPassword={oldPassword}
              newPassword={newPassword}
              confirmPassword={confirmPassword}
              setOldPassword={setOldPassword}
              setNewPassword={setNewPassword}
              setConfirmPassword={setConfirmPassword}
              showOldPassword={showOldPassword}
              showNewPassword={showNewPassword}
              showConfirmPassword={showConfirmPassword}
              setShowOldPassword={setShowOldPassword}
              setShowNewPassword={setShowNewPassword}
              setShowConfirmPassword={setShowConfirmPassword}
              onClose={() => setShowPasswordModal(false)}
              onSubmit={handleChangePassword}
            />
          )}

          <VerifyOtpModal
            isOpen={showVerifyEmailModal}
            email={profile?.email}
            onClose={() => setShowVerifyEmailModal(false)}
            onVerify={handleVerifyEmail}
            onResend={sendEmailVerificationApi}
          />

          <PhoneVerifyModal
            isOpen={showVerifyPhoneModal}
            initialPhone={phone}
            onClose={() => setShowVerifyPhoneModal(false)}
            onVerified={() => {
              setShowVerifyPhoneModal(false);
              dispatch(getProfile());
            }}
          />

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
              onSubmit={
                editAddressData ? handleUpdateAddress : handleOnsubmitAddress
              }
            />
          )}
        </div>
        </main>
      </div>
    </PrivateRoute>
  );
};

export default Page;
