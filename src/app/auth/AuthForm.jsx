"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import LoginForm from "./LoginForm";
import OtpLoginForm from "./OtpLoginForm";
import SignupForm from "./SignupForm";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { loginUser, signupUser } from "@/redux/features/authSlice";
import { setUserData, trackCompleteRegistration } from "@/lib/meta-pixel";
import { normalizePhone } from "@/lib/validators";
import { Leaf, Sparkles, MapPin, ShieldCheck } from "lucide-react";

// Decorative brand notes for the dark panel beside the form (desktop only).
// Chambal valley, the clay pot, ghee over a hot roti.
const AUTH_PHOTOS = [
  "/navprana-showcase/door-chambal.jpg",
  "/navprana-showcase/door-bilona.jpg",
  "/navprana-showcase/story-poster.jpg",
];

const BRAND_FACTS = [
  { icon: Sparkles, text: "Hand-churned bilona" },
  { icon: MapPin, text: "A2 milk, Chambal valley" },
  { icon: ShieldCheck, text: "FSSAI certified" },
];

// Shared auth form — used by both /signin and /signup pages
const AuthForm = ({ initialTab = "signin" }) => {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [showPassword, setShowPassword] = useState(false);
  const [signinLoading, setSigninLoading] = useState(false);
  const [signupLoading, setSignupLoading] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [signupErrors, setSignupErrors] = useState({});

  const dispatch = useDispatch();
  const router = useRouter();

  const [signinForm, setSigninForm] = useState({ email: "", password: "" });
  const [signupForm, setSignupForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
  });

  // "password" or "otp" (WhatsApp) on the Sign In tab.
  const [signinMode, setSigninMode] = useState("password");

  // Where to go after signing in, e.g. checkout sends a shopper here with
  // ?next=/checkout. Read once on mount, because switching tabs rewrites the
  // URL without it. Only same-site paths, so the link cannot bounce people to
  // another site.
  const nextPath = useRef("/");
  useEffect(() => {
    const next = new URLSearchParams(window.location.search).get("next");
    if (next && next.startsWith("/") && !next.startsWith("//")) nextPath.current = next;
  }, []);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    // Navigate to the clean URL for the chosen tab
    router.replace(tab === "signup" ? "/signup" : "/signin", { scroll: false });
  };

  const handleOtpSuccess = (res) => {
    if (res.is_new_user) {
      toast.success("Account created! Welcome to NavPrana.");
      setUserData({
        email: res.email,
        phone_number: res.phone_number,
        first_name: res.first_name,
        last_name: res.last_name,
      });
      trackCompleteRegistration("whatsapp");
    } else {
      toast.success("Login successful");
    }
    router.push(nextPath.current);
  };

  const handleSignIn = async () => {
    if (signinLoading) return;
    try {
      setSigninLoading(true);
      await dispatch(loginUser(signinForm)).unwrap();
      toast.success("Login successful");
      router.push(nextPath.current);
    } catch (err) {
      setLoginError(err?.message || err?.error || "Invalid email/phone or password");
    } finally {
      setSigninLoading(false);
    }
  };

  const handleSignUp = async () => {
    if (signupLoading) return;
    try {
      setSignupLoading(true);
      setSignupErrors({});
      // Cleaned again rather than trusted from the form: the blur that trims
      // the email and strips the country code never fires if the visitor
      // submits straight from a field with the keyboard.
      const email = signupForm.email.trim();
      const firstName = signupForm.firstName.trim();
      const lastName = signupForm.lastName.trim();
      const phone = normalizePhone(signupForm.phone);
      // No OTP step any more: the account is active and signed in at once.
      // Customers were dropping off waiting for the mail; the email can be
      // verified later from the profile page.
      await dispatch(
        signupUser({
          first_name: firstName,
          last_name: lastName,
          email,
          phone_number: phone,
          password: signupForm.password,
        }),
      ).unwrap();
      toast.success("Account created! Welcome to NavPrana.");
      // 📊 Meta Pixel — attach the new customer's details BEFORE the event, so
      // the signup itself is matchable. ProfileContext only loads on a full
      // page load, so without this the pixel stays anonymous for this session.
      // Normalised the same way the account was created, or Meta hashes a
      // different string here than it does everywhere else and the new customer
      // fails to match against their own later events.
      setUserData({
        email,
        phone_number: phone,
        first_name: firstName,
        last_name: lastName,
      });
      trackCompleteRegistration("email");
      router.push(nextPath.current);
    } catch (err) {
      if (typeof err === "object" && err !== null) {
        const fieldMap = {
          first_name: "firstName",
          last_name: "lastName",
          email: "email",
          phone_number: "phone",
          password: "password",
        };
        const mapped = {};
        for (const [key, val] of Object.entries(err)) {
          const formKey = fieldMap[key] || key;
          mapped[formKey] = Array.isArray(val) ? val[0] : val;
        }
        setSignupErrors(mapped);
      } else {
        toast.error(err || "Signup failed");
      }
    } finally {
      setSignupLoading(false);
    }
  };

  return (
    <div className="np-page np-page-offset flex flex-col">
      {/* soft gold glow at the top of the page */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[560px] bg-[radial-gradient(900px_420px_at_50%_0%,rgba(226,196,122,0.25),transparent_70%)]"
      />
      {/* faint gold lattice, faded out toward the middle, and warm corners */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.55] [mask-image:radial-gradient(ellipse_at_50%_45%,transparent_30%,#000_85%)] bg-[linear-gradient(45deg,transparent_47%,rgba(184,145,58,0.16)_49%,rgba(184,145,58,0.16)_51%,transparent_53%),linear-gradient(-45deg,transparent_47%,rgba(184,145,58,0.16)_49%,rgba(184,145,58,0.16)_51%,transparent_53%)] bg-[length:44px_44px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -right-24 w-[620px] h-[460px] rounded-full bg-[#e2c47a]/14 blur-3xl"
      />
      <main className="relative flex-1 flex items-center justify-center pb-20 md:pb-28 px-4 sm:px-6">
        <div className="w-full max-w-md lg:max-w-5xl xl:max-w-6xl grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:grid-rows-[auto_1fr] lg:gap-x-10 lg:gap-y-0 xl:gap-x-14">

          {/* Dark forest panel behind the brand block — desktop only */}
          <div
            aria-hidden="true"
            className="hidden lg:block lg:col-start-1 lg:row-start-1 lg:row-span-2 np-surface-dark np-grain overflow-hidden rounded-[2rem] shadow-[0_40px_90px_-40px_rgba(18,32,26,0.7)]"
          >
            {/* NavPrana photographs, fading slowly one into the next */}
            {AUTH_PHOTOS.map((src, i) => (
              <div
                key={src}
                className="np-auth-photo absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url(${src})`, animationDelay: `${i * 8}s` }}
              />
            ))}
            {/* forest wash so the type stays readable: heavy at the top and bottom, lighter between */}
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(14,26,19,0.86)_0%,rgba(14,26,19,0.5)_34%,rgba(14,26,19,0.42)_55%,rgba(10,19,14,0.92)_100%)]" />
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(14,26,19,0.55),transparent_70%)]" />
            <div className="pointer-events-none absolute -top-40 -left-24 w-[560px] h-[420px] rounded-full bg-[#e2c47a]/12 blur-3xl" />
            <div className="pointer-events-none absolute inset-3 rounded-[1.6rem] border border-[#e2c47a]/30" />
            <div className="pointer-events-none absolute inset-[18px] rounded-[1.35rem] border border-[#e2c47a]/12" />
          </div>

          {/* Brand */}
          <div className="relative z-10 text-center lg:text-left lg:col-start-1 lg:row-start-1 lg:px-12 lg:pt-14 xl:px-16 xl:pt-16">
            <div className="np-medallion w-12 h-12 mx-auto mb-4 lg:hidden">
              <Leaf size={20} strokeWidth={1.6} />
            </div>
            <div className="np-eyebrow hidden lg:inline-flex lg:text-[#e2c47a] lg:after:hidden">
              Pure • Natural • Trusted
            </div>
            <h1 className="np-display text-3xl sm:text-4xl lg:text-6xl xl:text-7xl lg:text-[#f7f0de] lg:[&_em]:bg-[linear-gradient(100deg,#fae7b2_0%,#d9b25a_50%,#f7e09e_100%)]">
              Nav<em>Prana</em>
            </h1>
            <div aria-hidden="true" className="np-ornament hidden lg:flex justify-start my-7">
              ✦
            </div>
            <p className="text-sm text-[#5f6b5c] mt-2 lg:mt-0 lg:max-w-sm lg:text-lg lg:leading-relaxed lg:text-[#efe6d0]/80">
              Pure wellness, naturally delivered
            </p>
          </div>

          {/* Brand facts — desktop only */}
          <ul className="hidden lg:block relative z-10 lg:col-start-1 lg:row-start-2 self-end max-w-md px-12 pt-10 pb-14 xl:px-16 xl:pb-16">
            {BRAND_FACTS.map(({ icon: Icon, text }) => (
              <li
                key={text}
                className="flex items-center gap-4 py-4 border-t border-[#e2c47a]/15 last:border-b"
              >
                <span className="np-medallion np-medallion--dark w-10 h-10">
                  <Icon size={16} strokeWidth={1.6} />
                </span>
                <span className="text-[15px] font-medium text-[#f3ecdd]">{text}</span>
              </li>
            ))}
          </ul>

          {/* Form */}
          <div className="w-full lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:self-center lg:py-6">

          {/* Tabs */}
          <div className="rounded-full border border-[#b8913a]/25 bg-[#fffdf8]/80 p-1 mb-6 shadow-[0_14px_30px_-24px_rgba(60,45,20,0.5)]">
            <div className="grid grid-cols-2 gap-1">
              {["signin", "signup"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => handleTabChange(tab)}
                  className={`np-tab relative w-full min-h-11 cursor-pointer ${activeTab === tab
                      ? "is-active"
                      : ""
                    }`}
                >
                  {tab === "signin" ? "Sign In" : "Sign Up"}
                </button>
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait">
            {activeTab === "signin" && (
              <motion.div
                key="signin"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
              >
                {signinMode === "otp" ? (
                  <OtpLoginForm
                    onSuccess={handleOtpSuccess}
                    onUsePassword={() => setSigninMode("password")}
                  />
                ) : (
                  <LoginForm
                    form={signinForm}
                    setForm={setSigninForm}
                    showPassword={showPassword}
                    setShowPassword={setShowPassword}
                    onSubmit={handleSignIn}
                    loading={signinLoading}
                    error={loginError}
                    onUseOtp={() => setSigninMode("otp")}
                  />
                )}
              </motion.div>
            )}

            {activeTab === "signup" && (
              <motion.div
                key="signup"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
              >
                <SignupForm
                  form={signupForm}
                  setForm={setSignupForm}
                  showPassword={showPassword}
                  setShowPassword={setShowPassword}
                  onSubmit={handleSignUp}
                  loading={signupLoading}
                  apiErrors={signupErrors}
                />
                {/* OTP login creates the account for a new number, no password needed. */}
                <button
                  onClick={() => {
                    setSigninMode("otp");
                    handleTabChange("signin");
                  }}
                  className="w-full mt-4 min-h-10 text-center text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1b4d23] hover:text-[#8a6820] transition cursor-pointer"
                >
                  Sign up with phone number instead
                </button>
              </motion.div>
            )}
          </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AuthForm;
