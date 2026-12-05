"use client";

import { useState, useEffect, useRef } from "react";
import { X, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import NavPranaLoader from "../../../components/NavPranaLoader";

const VerifyOtpModal = ({ isOpen, email, onClose, onVerify, onResend }) => {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [cooldown, setCooldown] = useState(60);
  const [verifying, setVerifying] = useState(false);
  const inputRefs = useRef([]);

  // Reset when modal opens
  useEffect(() => {
    if (isOpen) {
      setOtp(["", "", "", "", "", ""]);
      setCooldown(60);
      setVerifying(false);
      setTimeout(() => inputRefs.current[0]?.focus(), 100);
    }
  }, [isOpen]);

  // Countdown timer
  useEffect(() => {
    if (!isOpen || cooldown === 0) return;

    const timer = setTimeout(() => {
      setCooldown((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [cooldown, isOpen]);

  if (!isOpen) return null;

  const handleChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (pasted.length === 0) return;
    const newOtp = [...otp];
    for (let i = 0; i < 6; i++) {
      newOtp[i] = pasted[i] || "";
    }
    setOtp(newOtp);
    const focusIndex = Math.min(pasted.length, 5);
    inputRefs.current[focusIndex]?.focus();
  };

  const otpString = otp.join("");

  const handleVerify = async () => {
    if (otpString.length < 6) return;
    setVerifying(true);
    await onVerify(otpString);
    setVerifying(false);
  };

  const handleResend = async () => {
    try {
      await onResend();
      setCooldown(60);
      toast.success("New OTP sent");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Could not resend OTP");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#12201a]/60 backdrop-blur-sm p-4">
      <div className="np-modal w-full max-w-sm p-5 pt-8 sm:p-8 relative">
        {verifying && <NavPranaLoader />}
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute right-3 top-3 w-10 h-10 flex items-center justify-center rounded-full ring-1 ring-[#b8913a]/30 text-[#6b5a35] hover:text-[#1b261b] hover:bg-[#f3e6c2]/50 transition cursor-pointer"
        >
          <X size={18} />
        </button>

        {/* Icon */}
        <div className="flex justify-center mb-5">
          <div className="np-medallion w-14 h-14">
            <ShieldCheck size={24} strokeWidth={1.6} />
          </div>
        </div>

        <h2 className="np-display text-2xl text-center mb-2">
          Verify your <em>email</em>
        </h2>

        <p className="text-sm text-center text-[#5f6b5c] leading-relaxed mb-6">
          We sent a 6-digit code to<br />
          <span className="font-semibold text-[#1b261b] break-all">{email}</span>
          <br />
          <span className="text-xs text-[#8a7a55]">Can&apos;t find it? Check your spam folder.</span>
        </p>

        {/* OTP Inputs */}
        <div className="flex justify-center gap-2 sm:gap-2.5 mb-6" onPaste={handlePaste}>
          {otp.map((digit, index) => (
            <input
              key={index}
              ref={(el) => (inputRefs.current[index] = el)}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              className="w-full max-w-11 min-w-0 h-12 sm:h-14 bg-[#fffdf8] border border-[#b8913a]/30 rounded-xl text-center text-lg font-semibold text-[#1b261b] tabular-nums outline-none transition
                hover:border-[#b8913a]/50 focus:border-[#b8913a] focus:bg-white focus:ring-4 focus:ring-[#e2c47a]/30"
            />
          ))}
        </div>

        {/* Verify */}
        <button
          className="np-btn-primary np-btn-block cursor-pointer"
          onClick={handleVerify}
          disabled={otpString.length < 6 || verifying}
        >
          {verifying ? "Verifying..." : "Verify OTP"}
        </button>

        {/* Resend OTP */}
        <div className="text-center mt-4 min-h-10 flex items-center justify-center">
          {cooldown > 0 ? (
            <p className="text-xs text-[#8a7a55]">
              Resend code in <span className="font-semibold text-[#1b261b] tabular-nums">{cooldown}s</span>
            </p>
          ) : (
            <button
              onClick={handleResend}
              className="min-h-10 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1b4d23] hover:text-[#8a6820] transition cursor-pointer"
            >
              Resend OTP
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default VerifyOtpModal;
