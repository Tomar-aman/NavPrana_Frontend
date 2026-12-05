"use client";

import { useEffect, useState } from "react";
import { X, ArrowLeft } from "lucide-react";
import WhatsAppIcon from "./icons/WhatsAppIcon";
import { toast } from "sonner";
import {
  otpErrorMessage,
  sendPhoneVerificationApi,
  verifyPhoneApi,
} from "@/services/auth/phoneOtp";
import { normalizePhone, sanitizePhoneInput, validatePhone } from "@/lib/validators";
import NavPranaLoader from "./NavPranaLoader";

const RESEND_SECONDS = 60;

/**
 * Verify the signed-in customer's phone with a WhatsApp code. Used from the
 * profile page and at checkout, where COD needs a verified number.
 *
 * The number stays editable: a Google sign-up may have none, and a typo is
 * the very thing this exists to catch. It is only saved once the code checks
 * out, and `onVerified` receives the updated profile.
 */
const PhoneVerifyModal = ({
  isOpen,
  initialPhone = "",
  onClose,
  onVerified,
  title = "Verify your phone",
  description = "We'll send an OTP to this number on WhatsApp.",
}) => {
  const [step, setStep] = useState("phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (!isOpen) return;
    setStep("phone");
    setPhone(initialPhone || "");
    setCode("");
    setError("");
  }, [isOpen, initialPhone]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  if (!isOpen) return null;

  const sendCode = async () => {
    const phoneError = validatePhone(phone);
    if (phoneError) return setError(phoneError);
    setError("");
    setLoading(true);
    try {
      await sendPhoneVerificationApi(normalizePhone(phone));
      toast.success("OTP sent on your WhatsApp", { icon: <WhatsAppIcon size={18} /> });
      setStep("code");
      setCode("");
      setCooldown(RESEND_SECONDS);
    } catch (err) {
      // A code went out seconds ago: let them type that one.
      if (err?.response?.status === 429 && step === "phone") {
        setStep("code");
      }
      setError(otpErrorMessage(err, "Could not send OTP"));
    } finally {
      setLoading(false);
    }
  };

  const verify = async () => {
    if (code.length !== 6) return setError("Enter the 6-digit OTP");
    setError("");
    setLoading(true);
    try {
      const profile = await verifyPhoneApi(normalizePhone(phone), code);
      toast.success("Phone number verified");
      onVerified?.(profile);
    } catch (err) {
      setError(otpErrorMessage(err, "Invalid code"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#12201a]/60 backdrop-blur-sm p-4">
      <div className="np-modal w-full max-w-sm p-6 sm:p-7 relative">
        {loading && <NavPranaLoader />}
        <button
          onClick={onClose}
          className="absolute right-3 top-3 w-10 h-10 rounded-full flex items-center justify-center text-[#8a7a55] ring-1 ring-[#b8913a]/30 hover:bg-[#f3e6c2]/50 hover:text-[#1b261b] transition-colors cursor-pointer"
        >
          <X size={18} />
        </button>

        <div className="flex justify-center mb-5">
          <div className="w-16 h-16 rounded-full bg-[#25D366]/10 ring-1 ring-[#25D366]/25 shadow-[0_12px_26px_-14px_rgba(37,211,102,0.7)] flex items-center justify-center">
            <WhatsAppIcon size={30} />
          </div>
        </div>

        <h2 className="np-display text-xl md:text-2xl text-center mb-2">{title}</h2>
        <p className="text-sm text-center text-[#5f6b5c] leading-relaxed mb-6">
          {step === "phone" ? (
            description
          ) : (
            <>
              <span className="inline-flex items-center gap-1.5">
                <WhatsAppIcon size={15} /> OTP sent on your WhatsApp
              </span>
              <br />
              <span className="font-semibold tabular-nums text-[#1b261b]">+91 {normalizePhone(phone)}</span>
            </>
          )}
        </p>

        {step === "phone" ? (
          <input
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="98765 43210"
            value={phone}
            onChange={(e) => setPhone(sanitizePhoneInput(e.target.value))}
            onKeyDown={(e) => e.key === "Enter" && sendCode()}
            className="np-input py-3.5"
          />
        ) : (
          <input
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="6-digit OTP"
            maxLength={6}
            autoFocus
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
            onKeyDown={(e) => e.key === "Enter" && verify()}
            className="np-input py-3.5 text-center text-lg font-semibold tabular-nums tracking-[0.4em]"
          />
        )}

        {error && <p className="text-xs text-[#9f2d20] mt-2.5 text-center">{error}</p>}

        <button
          onClick={step === "phone" ? sendCode : verify}
          disabled={loading}
          className="np-btn-primary np-btn-block mt-5 cursor-pointer"
        >
          {step === "phone" ? "Send OTP" : "Verify"}
        </button>

        {step === "code" && (
          <div className="flex items-center justify-between text-xs mt-3">
            <button
              onClick={() => { setStep("phone"); setError(""); }}
              className="flex items-center gap-1.5 min-h-10 text-[#5f6b5c] hover:text-[#1b261b] transition-colors cursor-pointer"
            >
              <ArrowLeft size={13} /> Change number
            </button>
            {cooldown > 0 ? (
              <span className="tabular-nums text-[#8a7a55]">Resend in {cooldown}s</span>
            ) : (
              <button onClick={sendCode} className="min-h-10 font-semibold text-[#1b4d23] underline decoration-[#b8913a]/60 underline-offset-4 hover:text-[#8a6820] transition-colors cursor-pointer">
                Resend OTP
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default PhoneVerifyModal;
