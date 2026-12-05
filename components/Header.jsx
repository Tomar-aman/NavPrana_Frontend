"use client";

import { useEffect, useState, useRef } from "react";
import {
  ShoppingCart,
  Menu,
  X,
  User,
  LogOut,
  Package,
  ChevronDown,
  Home,
  ShoppingBag,
  Info,
  MessageSquare,
  Gift,
  Tag,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

import LogoImage from "@/assets/logo-ghee.svg";
import { logout } from "@/redux/features/authSlice";
import { getProfile } from "@/redux/features/profileSlice";
import { getCart } from "@/redux/features/cartSlice";
import { usePricing } from "@/hooks/usePricing";
import { activeFestival } from "@/lib/festival";
import Toran from "./festive/Toran";

const NAV_LINKS = [
  { label: "Home", path: "/", icon: Home },
  { label: "Products", path: "/products", icon: ShoppingBag },
  { label: "Spin & Win", path: "/spin", icon: Gift },
  { label: "About", path: "/about", icon: Info },
  { label: "Contact", path: "/contact", icon: MessageSquare },
];

const Header = () => {
  const { pricing } = usePricing();
  // Read on the client after mount: the header is statically rendered, and a
  // build made before the festival starts must not hydrate into a mismatch.
  const [festival, setFestival] = useState(null);
  useEffect(() => setFestival(activeFestival()), []);
  const dispatch = useDispatch();
  const router = useRouter();
  const pathname = usePathname();

  const [isOpen, setIsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [hideTopBar, setHideTopBar] = useState(false);

  const profileRef = useRef(null);

  const { isAuthenticated } = useSelector((state) => state.auth);
  const { data: profile } = useSelector((state) => state.profile);
  const { items = [] } = useSelector((state) => state.cart);

  const cartItemQuantity = items.length;

  /* Fetch profile & cart */
  useEffect(() => {
    if (isAuthenticated) {
      dispatch(getProfile());
    }
    // Cart loads for guests too. The thunk reads localStorage when there is no
    // token, so without this a signed-out shopper's cart survived in storage but
    // stayed invisible after a page reload — badge at 0, and product buttons
    // back to "Add to Cart" for items already in the cart.
    dispatch(getCart());
  }, [isAuthenticated, dispatch]);

  /* Hide top bar on scroll */
  useEffect(() => {
    const handleScroll = () => {
      setHideTopBar(window.scrollY > 80);
      setIsOpen(false);
      setIsProfileOpen(false);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  /* Close profile dropdown on outside click */
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setIsProfileOpen(false);
      }
    };

    if (isProfileOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isProfileOpen]);

  /* Close menus on route change */
  useEffect(() => {
    setIsOpen(false);
    setIsProfileOpen(false);
  }, [pathname]);

  const handleLogout = () => {
    dispatch(logout());
    setIsProfileOpen(false);
    router.replace("/signin");
  };

  const capitalize = (text = "") =>
    text.charAt(0).toUpperCase() + text.slice(1);

  const initials =
    profile?.first_name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase() || "U";

  return (
    <motion.header className="fixed top-0 w-full z-50">
      {/* TOP BAR */}
      <AnimatePresence>
        {!hideTopBar && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 32, opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-[#12201a] border-b border-[#c9a148]/25 flex items-center overflow-hidden"
          >
            {/* NOTE: this bar renders on EVERY page. It previously carried five
                health claims — "Boosts Immunity", "Enhances Brain Health",
                "Supports Heart Health" and so on. Claims like those need
                substantiation under FSSAI's Advertising and Claims Regulations
                2018, and unsubstantiated health claims on a food product are a
                regulatory exposure, not a marketing choice. These replacements
                are all facts stated elsewhere on the site — and free shipping
                on every page converts better than a brain-health claim anyway.
                Keep anything added here factual. */}
            <div className="animate-marquee whitespace-nowrap text-[#f3e6c2] text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.22em]">
              {/* ✦ separators in gold, matching the homepage ribbon. */}
              {[
                ...(festival?.name === "Diwali"
                  ? [
                      "🪔 Shubh Deepavali from NavPrana",
                      `Order by ${festival.orderBy} for delivery before Diwali`,
                    ]
                  : []),
                `Free shipping above ₹${Math.round(pricing.free_shipping_threshold)}`,
                "Hand-churned bilona method",
                "Grass-fed, open grazing",
                "FSSAI certified",
                "One ingredient, nothing added",
              ].map((text) => (
                <span key={text} className="inline-flex items-center">
                  <span className="mx-7">{text}</span>
                  <span aria-hidden="true" className="text-[#c9a148]">✦</span>
                </span>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MAIN HEADER */}
      <div className="bg-white/95 backdrop-blur-md border-b border-[#b8913a]/15 shadow-[0_6px_28px_-14px_rgba(18,32,26,0.14)]">
        <div className="container mx-auto px-6 py-3">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <Link href="/" className="shrink-0">
              <Image
                src={LogoImage}
                alt="NavPrana Organics"
                width={160}
                height={60}
                className="w-32 md:w-36 lg:w-40"
              />
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-1">
              {NAV_LINKS.map((item) => {
                const isActive = pathname === item.path;

                return (
                  <Link
                    key={item.label}
                    href={item.path}
                    className={`relative whitespace-nowrap px-2 lg:px-4 py-2 text-[10.5px] lg:text-xs font-semibold uppercase tracking-[0.1em] lg:tracking-[0.16em] transition-colors ${isActive
                      ? "text-[#1b261b]"
                      : "text-[#5f6b5c] hover:text-[#8a6820]"
                      }`}
                  >
                    {item.label}

                    {/* Active indicator dot */}
                    {isActive && (
                      <motion.span
                        layoutId="activeNav"
                        className="absolute -bottom-0.5 left-2 right-2 lg:left-4 lg:right-4 h-px bg-gradient-to-r from-transparent via-[#b8913a] to-transparent"
                      />
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Right Side */}
            <div className="flex items-center gap-2">
              {/* Cart */}
              <Link
                href="/cart"
                aria-label="Cart"
                className="relative p-2.5 rounded-full hover:bg-[#f3e6c2]/50 transition"
              >
                <ShoppingCart className="h-5 w-5 text-[#1b261b]" strokeWidth={1.6} />
                {cartItemQuantity > 0 && (
                  <span className="absolute top-0 right-0 bg-gradient-to-br from-[#f0d790] to-[#b8913a] text-[#12201a] text-[10px] font-bold h-[18px] min-w-[18px] px-1 rounded-full flex items-center justify-center ring-2 ring-white">
                    {cartItemQuantity}
                  </span>
                )}
              </Link>

              {/* Auth */}
              {!isAuthenticated ? (
                <Link
                  href="/signin"
                  className="hidden sm:inline-flex np-btn-primary np-btn-sm whitespace-nowrap"
                >
                  Sign In
                </Link>
              ) : (
                <div className="relative" ref={profileRef}>
                  <button
                    onClick={() => {
                      setIsProfileOpen(!isProfileOpen);
                      setIsOpen(false);
                    }}
                    className={`flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-full border transition cursor-pointer ${isProfileOpen
                      ? "bg-[#f3e6c2]/50 border-[#b8913a]/40"
                      : "border-transparent hover:bg-[#f3e6c2]/40 hover:border-[#b8913a]/25"
                      }`}
                  >
                    {/* Avatar circle */}
                    <div className="w-8 h-8 rounded-full bg-[#12201a] ring-1 ring-[#e2c47a]/40 flex items-center justify-center overflow-hidden">
                      {profile?.profile_picture ? (
                        <img
                          src={profile.profile_picture}
                          alt=""
                          className="w-8 h-8 rounded-full object-cover"
                        />
                      ) : (
                        <span className="text-[11px] font-semibold tracking-wide text-[#f0d790]">
                          {initials}
                        </span>
                      )}
                    </div>
                    <span className="hidden sm:inline text-sm font-medium text-[#1b261b] max-w-[80px] truncate">
                      {capitalize(profile?.first_name)}
                    </span>
                    <ChevronDown
                      size={14}
                      className={`hidden sm:block text-[#b8913a] transition-transform ${isProfileOpen ? "rotate-180" : ""
                        }`}
                    />
                  </button>

                  <AnimatePresence>
                    {isProfileOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.95 }}
                        transition={{ duration: 0.15, ease: "easeOut" }}
                        className="absolute right-0 mt-3 w-60 bg-[#fffdf8] rounded-2xl border border-[#b8913a]/25 shadow-[0_30px_60px_-24px_rgba(18,32,26,0.4)] overflow-hidden"
                      >
                        {/* User info */}
                        <div className="px-4 py-3.5 border-b border-[#b8913a]/15 bg-[#f2eadb]/60">
                          <p className="text-sm font-semibold text-[#1b261b] truncate">
                            {capitalize(profile?.first_name)}{" "}
                            {capitalize(profile?.last_name)}
                          </p>
                          <p className="text-xs text-[#6b5a35] truncate">
                            {profile?.email}
                          </p>
                        </div>

                        {/* Links */}
                        <div className="py-1.5">
                           <Link
                            href="/profile"
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-[#1b261b] hover:bg-[#f3e6c2]/40 transition"
                          >
                            <div className="np-medallion w-7 h-7">
                              <User size={13} />
                            </div>
                            My Profile
                          </Link>
                          <Link
                            href="/my-coupons"
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-[#1b261b] hover:bg-[#f3e6c2]/40 transition"
                          >
                            <div className="np-medallion w-7 h-7">
                              <Tag size={13} />
                            </div>
                            My Coupons
                          </Link>
                          <Link
                            href="/order"
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-[#1b261b] hover:bg-[#f3e6c2]/40 transition"
                          >
                            <div className="np-medallion w-7 h-7">
                              <Package size={13} />
                            </div>
                            My Orders
                          </Link>
                        </div>

                        {/* Logout */}
                        <div className="border-t border-[#b8913a]/15 py-1.5">
                          <button
                            onClick={handleLogout}
                            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-[#9f2d20] hover:bg-[#9f2d20]/5 transition cursor-pointer"
                          >
                            <div className="w-7 h-7 rounded-full bg-[#9f2d20]/8 ring-1 ring-[#9f2d20]/20 flex items-center justify-center">
                              <LogOut size={13} className="text-[#9f2d20]" />
                            </div>
                            Log Out
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}

              {/* Mobile Toggle */}
              <button
                aria-label={isOpen ? "Close menu" : "Open menu"}
                className="md:hidden p-2.5 rounded-full hover:bg-[#f3e6c2]/50 transition cursor-pointer"
                onClick={() => {
                  setIsOpen(!isOpen);
                  setIsProfileOpen(false);
                }}
              >
                {isOpen ? (
                  <X size={20} className="text-[#1b261b]" />
                ) : (
                  <Menu size={20} className="text-[#1b261b]" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* MOBILE MENU */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="md:hidden bg-[#fffdf8]/97 backdrop-blur-md border-b border-[#b8913a]/20 overflow-hidden"
          >
            <div className="px-4 py-3 space-y-1">
              {NAV_LINKS.map((item) => {
                const isActive = pathname === item.path;
                const Icon = item.icon;

                return (
                  <Link
                    key={item.label}
                    href={item.path}
                    onClick={() => setIsOpen(false)}
                    className={`flex items-center gap-3 px-3 py-3 rounded-2xl text-xs font-semibold uppercase tracking-[0.14em] transition ${isActive
                      ? "text-[#1b261b] bg-[#f3e6c2]/50"
                      : "text-[#5f6b5c] hover:bg-[#f3e6c2]/30"
                      }`}
                  >
                    <div
                      className={`np-medallion w-8 h-8 ${isActive ? "" : "opacity-80"}`}
                    >
                      <Icon size={15} />
                    </div>
                    {item.label}
                  </Link>
                );
              })}

              {/* Mobile login button */}
              {!isAuthenticated && (
                <Link
                  href="/signin"
                  onClick={() => setIsOpen(false)}
                  className="np-btn-primary np-btn-block mt-3"
                >
                  Sign In
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {festival && <Toran />}
    </motion.header>
  );
};

export default Header;
