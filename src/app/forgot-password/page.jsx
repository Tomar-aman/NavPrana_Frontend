"use client";

import { useEffect, useState } from "react";
import {
  Mail, KeyRound, ArrowLeft, CheckCircle2, Send,
  ShieldCheck, Eye, EyeOff, Leaf,
} from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import {
  resetPassword, resetPasswordState,
  sendForgotOtp, verifyForgotOtp,
} from "@/redux/features/passwordSlice";
import { normalizePhone, validatePhone } from "@/lib/validators";
import WhatsAppIcon from "../../../components/icons/WhatsAppIcon";

const RESEND_SECONDS = 60;

const STEPS = { EMAIL: 1, OTP: 2, RESET: 3 };
const stepMeta = [
  { id: STEPS.EMAIL, label: "Account" },
  { id: STEPS.OTP, label: "Verify" },
  { id: STEPS.RESET, label: "Reset" },
];

export default function Page() {
  // Email or mobile number; anything with an "@" is read as an email.
  const [email, setEmail] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const dispatch = useDispatch();
  const { step, contact, reset } = useSelector((s) => s.password);
  const router = useRouter();
  const isPhone = Boolean(contact?.phone_number);
  const sentTo = isPhone ? `+91 ${contact.phone_number}` : contact?.email;

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const sendOtp = async (target) => {
    try {
      setLoading(true);
      await dispatch(sendForgotOtp(target)).unwrap();
      if (target.phone_number) {
        toast.success("OTP sent on your WhatsApp", { icon: <WhatsAppIcon size={18} /> });
      } else {
        toast.success("OTP sent to your email");
      }
      setOtp("");
      setCooldown(RESEND_SECONDS);
    } catch (err) { toast.error(err || "Failed to send OTP"); }
    finally { setLoading(false); }
  };

  /* ── handlers ── */
  const onSubmitEmail = async () => {
    const id = email.trim();
    if (!id) { toast.warning("Please enter your email or phone number"); return; }
    if (id.includes("@")) return sendOtp({ email: id });
    const phoneError = validatePhone(id);
    if (phoneError) { toast.warning(phoneError); return; }
    sendOtp({ phone_number: normalizePhone(id) });
  };

  const onSubmitOTP = async () => {
    if (otp.length !== 6) { toast.warning("Enter a valid 6-digit OTP"); return; }
    try {
      setLoading(true);
      await dispatch(verifyForgotOtp({ contact, otp })).unwrap();
      toast.success("OTP verified!");
    } catch (err) { toast.error(err || "Invalid OTP"); }
    finally { setLoading(false); }
  };

  const onSubmitReset = async () => {
    if (!password || !confirmPassword) { toast.warning("Please fill all fields"); return; }
    if (password.length < 8) { toast.warning("Password must be at least 8 characters"); return; }
    if (password !== confirmPassword) { toast.error("Passwords do not match"); return; }
    try {
      setLoading(true);
      await dispatch(resetPassword({ ...reset, password, confirm_password: confirmPassword })).unwrap();
      toast.success("Password reset successful!");
      dispatch(resetPasswordState());
      router.push("/signin");
    } catch (err) { toast.error(err); }
    finally { setLoading(false); }
  };

  /* ── per-step content ── */
  const stepIcon = {
    [STEPS.EMAIL]: <Mail size={24} strokeWidth={1.6} />,
    [STEPS.OTP]: isPhone ? <WhatsAppIcon size={26} /> : <KeyRound size={24} strokeWidth={1.6} />,
    [STEPS.RESET]: <ShieldCheck size={24} strokeWidth={1.6} />,
  };
  const stepTitle = {
    [STEPS.EMAIL]: "Forgot Password?",
    [STEPS.OTP]: isPhone ? "Check your WhatsApp" : "Check your email",
    [STEPS.RESET]: "Create new password",
  };
  const stepSub = {
    [STEPS.EMAIL]: "Enter your email or phone number and we'll send you a one-time password.",
    [STEPS.OTP]: `Enter the 6-digit OTP sent to ${sentTo || ""}`,
    [STEPS.RESET]: "Almost done — choose a strong new password.",
  };

  /* ── input class helper ── */
  const inputCls = (hasError = false) =>
    `np-input pl-11 pr-4
     ${hasError
      ? "border-[#9f2d20] focus:shadow-[0_0_0_4px_rgba(159,45,32,0.12)]"
      : ""}`;

  return (
    <div className="np-page np-page-offset flex flex-col">
      {/* soft gold glow at the top of the page */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[560px] bg-[radial-gradient(900px_420px_at_50%_0%,rgba(226,196,122,0.25),transparent_70%)]"
      />

      <div className="relative flex-1 flex items-center justify-center px-4 sm:px-6 pb-20 md:pb-28">
      <div className="w-full max-w-md lg:max-w-5xl xl:max-w-6xl grid lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] gap-10 xl:gap-14">

      {/* ═══════════ LEFT PANEL — brand ═══════════ */}
      <div className="hidden lg:flex flex-col justify-between gap-12 np-surface-dark np-on-dark np-grain rounded-[2rem] px-12 py-14 xl:px-16 xl:py-16 overflow-hidden shadow-[0_40px_90px_-40px_rgba(18,32,26,0.7)]">

        {/* decorative glow + inner gold frame */}
        <div aria-hidden="true" className="pointer-events-none absolute -top-40 -left-24 w-[560px] h-[420px] rounded-full bg-[#e2c47a]/12 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-3 rounded-[1.6rem] border border-[#e2c47a]/15" />

        {/* logo */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="np-medallion np-medallion--dark w-10 h-10">
            <Leaf size={18} strokeWidth={1.6} />
          </div>
          <span className="text-[#f7f0de] font-semibold text-sm uppercase tracking-[0.2em]">NavPrana Organics</span>
        </div>

        {/* center copy */}
        <div className="relative z-10">
          <div className="np-eyebrow np-eyebrow--left">
            Pure • Natural • Trusted
          </div>
          <h2 className="np-display text-5xl xl:text-6xl">
            Secure your<br />account in<br /><em>seconds.</em>
          </h2>
          <div aria-hidden="true" className="np-ornament justify-start my-7">
            ✦
          </div>
          <p className="text-[#efe6d0]/75 text-[15px] leading-relaxed max-w-sm">
            Follow the simple steps to verify your identity and set a new password for your NavPrana account.
          </p>

          {/* step pills */}
          <div className="mt-8 max-w-sm border-t border-[#e2c47a]/15">
            {[
              { n: "01", label: "Enter your email or phone number" },
              { n: "02", label: "Verify with the OTP sent to you" },
              { n: "03", label: "Set your new password" },
            ].map((s) => (
              <div key={s.n} className="flex items-center gap-4 py-3.5 border-b border-[#e2c47a]/15">
                <span className="np-numeral text-xl w-8 shrink-0 tabular-nums">{s.n}</span>
                <span className="text-[#f3ecdd]/85 text-sm">{s.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* brand facts + footer quote */}
        <div className="relative z-10 space-y-5">
          <ul className="flex flex-wrap gap-2">
            {["Hand-churned bilona", "A2 milk, Chambal valley", "FSSAI certified"].map((fact) => (
              <li key={fact} className="np-chip">{fact}</li>
            ))}
          </ul>
          <p className="text-[#e9e1cc]/45 text-xs italic">
            "Pure wellness, naturally delivered."
          </p>
        </div>
      </div>

      {/* ═══════════ RIGHT PANEL — form ═══════════ */}
      <div className="flex flex-col items-center justify-center lg:py-6">

        {/* Mobile logo */}
        <div className="lg:hidden flex items-center gap-2.5 mb-8">
          <div className="np-medallion w-9 h-9">
            <Leaf size={16} strokeWidth={1.6} />
          </div>
          <span className="font-semibold text-xs uppercase tracking-[0.2em] text-[#1b261b]">NavPrana Organics</span>
        </div>

        <div className="np-card relative w-full p-6 sm:p-8">
          {/* gold hairline accent */}
          <div aria-hidden="true" className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#b8913a]/70 to-transparent" />

          {/* Step indicator */}
          <div className="flex items-center mb-9">
            {stepMeta.map((s, i) => (
              <div key={s.id} className="flex items-center flex-1">
                <div className="flex items-center gap-2 shrink-0">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold tabular-nums transition-all ${step > s.id ? "bg-[#1b3324] text-[#f0d790] ring-1 ring-[#e2c47a]/40"
                      : step === s.id ? "bg-gradient-to-br from-[#2d6e2d] to-[#173d1d] text-[#fbf5e6] ring-4 ring-[#e2c47a]/30"
                        : "bg-[#f2eadb] text-[#8a7a55] ring-1 ring-[#b8913a]/25"
                    }`}>
                    {step > s.id ? <CheckCircle2 size={14} /> : s.id}
                  </div>
                  <span className={`text-[10px] font-semibold uppercase tracking-[0.16em] hidden sm:block transition-colors ${step >= s.id ? "text-[#1b4d23]" : "text-[#a39a85]"
                    }`}>{s.label}</span>
                </div>
                {i < stepMeta.length - 1 && (
                  <div className={`flex-1 h-px mx-3 transition-all duration-500 ${step > s.id ? "bg-[#b8913a]" : "bg-[#b8913a]/20"}`} />
                )}
              </div>
            ))}
          </div>

          {/* Icon + heading */}
          <div className="mb-8">
            <div className="np-medallion w-14 h-14 mb-5">
              {stepIcon[step]}
            </div>
            <h1 className="np-display text-[1.75rem] sm:text-3xl mb-2">
              {stepTitle[step]}
            </h1>
            <p className="text-sm text-[#5f6b5c] leading-relaxed">
              {stepSub[step]}
            </p>
          </div>

          {/* ── FORMS ── */}
          <AnimatePresence mode="wait">

            {/* Step 1: Email */}
            {step === STEPS.EMAIL && (
              <motion.div key="email"
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.2 }}>
                <div className="space-y-4">
                  <div>
                    <label className="np-label">Email or Phone Number</label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8a7a55]" />
                      <input type="text" autoComplete="username" placeholder="you@example.com or 98765 43210"
                        className={inputCls()}
                        value={email} onChange={(e) => setEmail(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && onSubmitEmail()} />
                    </div>
                  </div>
                  <button onClick={onSubmitEmail} disabled={loading}
                    className="np-btn-primary np-btn-block cursor-pointer">
                    {loading ? <span className="animate-pulse">Sending…</span> : <><Send size={15} /> Send OTP</>}
                  </button>
                </div>
              </motion.div>
            )}

            {/* Step 2: OTP */}
            {step === STEPS.OTP && (
              <motion.div key="otp"
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.2 }}>
                <div className="space-y-4">
                  <div>
                    <label className="np-label">One-Time Password</label>
                    <div className="relative">
                      <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8a7a55]" />
                      <input type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={6}
                        placeholder="• • • • • •"
                        className={`${inputCls()} text-center tracking-[0.6em] font-bold text-lg tabular-nums`}
                        value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                        onKeyDown={(e) => e.key === "Enter" && onSubmitOTP()} />
                    </div>
                    <p className="text-xs text-[#8a7a55] mt-2 text-center flex items-center justify-center gap-1.5">
                      {isPhone ? <><WhatsAppIcon size={13} /> OTP sent on your WhatsApp</> : "Check inbox and spam folder"}
                    </p>
                  </div>
                  <button onClick={onSubmitOTP} disabled={loading || otp.length !== 6}
                    className="np-btn-primary np-btn-block cursor-pointer">
                    {loading ? <span className="animate-pulse">Verifying…</span> : <><CheckCircle2 size={15} /> Verify OTP</>}
                  </button>
                  <div className="text-center text-[11px] font-semibold uppercase tracking-[0.16em] min-h-10 flex items-center justify-center">
                    {cooldown > 0 ? (
                      <span className="text-[#8a7a55] tabular-nums">Resend OTP in {cooldown}s</span>
                    ) : (
                      <button onClick={() => sendOtp(contact)} disabled={loading}
                        className="min-h-10 text-[#1b4d23] hover:text-[#8a6820] transition cursor-pointer disabled:opacity-50">
                        Resend OTP
                      </button>
                    )}
                  </div>
                  <button onClick={() => dispatch(resetPasswordState())}
                    className="w-full min-h-11 flex items-center justify-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6b5a35] hover:text-[#1b261b] rounded-full hover:bg-[#f3e6c2]/40 transition-all cursor-pointer">
                    <ArrowLeft size={14} /> Change email / number
                  </button>
                </div>
              </motion.div>
            )}

            {/* Step 3: Reset */}
            {step === STEPS.RESET && (
              <motion.div key="reset"
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.2 }}>
                <div className="space-y-4">
                  <div>
                    <label className="np-label">New Password</label>
                    <div className="relative">
                      <ShieldCheck className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8a7a55]" />
                      <input type={showPassword ? "text" : "password"} placeholder="Min. 8 characters"
                        className={inputCls()} value={password}
                        onChange={(e) => setPassword(e.target.value)} />
                      <button type="button" onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-1 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center text-[#8a7a55] hover:text-[#1b261b] transition-colors">
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="np-label">Confirm Password</label>
                    <div className="relative">
                      <ShieldCheck className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8a7a55]" />
                      <input type={showConfirm ? "text" : "password"} placeholder="Re-enter your password"
                        className={inputCls(confirmPassword.length > 0 && confirmPassword !== password)}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && onSubmitReset()} />
                      <button type="button" onClick={() => setShowConfirm(!showConfirm)}
                        className="absolute right-1 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center text-[#8a7a55] hover:text-[#1b261b] transition-colors">
                        {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                    {confirmPassword.length > 0 && confirmPassword !== password && (
                      <p className="text-xs text-[#9f2d20] mt-1.5">Passwords do not match</p>
                    )}
                  </div>
                  <button onClick={onSubmitReset} disabled={loading}
                    className="np-btn-primary np-btn-block cursor-pointer mt-2">
                    {loading ? <span className="animate-pulse">Resetting…</span> : <><ShieldCheck size={15} /> Reset Password</>}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Back to sign in */}
          <div className="mt-8 pt-5 border-t border-[#b8913a]/15 text-center">
            <Link href="/signin"
              className="inline-flex items-center min-h-10 gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6b5a35] hover:text-[#1b261b] transition-colors">
              <ArrowLeft size={14} /> Back to Sign In
            </Link>
          </div>
        </div>
      </div>
      </div>
      </div>
    </div>
  );
}
