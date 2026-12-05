"use client";

import { memo, useState } from "react";
import Link from "next/link";
import { Mail, Lock, Eye, EyeOff, ArrowRight, Phone } from "lucide-react";
import GoogleSignInButton from "./GoogleSignInButton";
import { validatePhone } from "@/lib/validators";

const LoginForm = memo(
  ({
    form,
    setForm,
    showPassword,
    setShowPassword,
    onSubmit,
    loading,
    error,
    onUseOtp,
  }) => {
    const [errors, setErrors] = useState({});

    /* ---------- VALIDATION ---------- */
    const validate = () => {
      const newErrors = {};

      // One field takes either: anything with an "@" is read as an email,
      // anything else as a mobile number.
      const id = form.email?.trim() || "";
      if (!id) {
        newErrors.email = "Enter your email or phone number";
      } else if (id.includes("@")) {
        if (!/^\S+@\S+\.\S+$/.test(id)) newErrors.email = "Enter a valid email address";
      } else {
        const phoneError = validatePhone(id);
        if (phoneError) newErrors.email = phoneError;
      }

      if (!form.password) {
        newErrors.password = "Password is required";
      }

      setErrors(newErrors);
      return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = () => {
      if (!validate()) return;
      onSubmit();
    };

    return (
      <div className="np-card relative p-6 sm:p-8">
        {/* gold hairline accent */}
        <div aria-hidden="true" className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#b8913a]/70 to-transparent" />
        <h2 className="np-display text-2xl sm:text-[1.75rem] mb-2">Welcome <em>back</em></h2>
        <p className="text-sm text-[#5f6b5c] mb-7">
          Sign in to your account to continue
        </p>

        <div className="space-y-4">
          {/* Email */}
          <div>
            <label className="np-label">
              Email or phone number
            </label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#f6ecd2] ring-1 ring-[#b8913a]/25 flex items-center justify-center">
                <Mail size={15} className="text-[#8a6820]" />
              </div>
              <input
                type="text"
                autoComplete="username"
                placeholder="you@example.com or 98765 43210"
                value={form.email}
                onChange={(e) => {
                  setForm({ ...form, email: e.target.value });
                  if (errors.email) setErrors({ ...errors, email: "" });
                }}
                className={`np-input pl-14 pr-4 ${errors.email ? "border-[#9f2d20] focus:shadow-[0_0_0_4px_rgba(159,45,32,0.12)]" : ""
                  }`}
              />
            </div>
            {errors.email && (
              <p className="text-xs text-[#9f2d20] mt-1.5">{errors.email}</p>
            )}
          </div>

          {/* Password */}
          <div>
            <label className="np-label">
              Password
            </label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#f6ecd2] ring-1 ring-[#b8913a]/25 flex items-center justify-center">
                <Lock size={15} className="text-[#8a6820]" />
              </div>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={form.password}
                onChange={(e) => {
                  setForm({ ...form, password: e.target.value });
                  if (errors.password) setErrors({ ...errors, password: "" });
                }}
                className={`np-input pl-14 pr-12 ${errors.password ? "border-[#9f2d20] focus:shadow-[0_0_0_4px_rgba(159,45,32,0.12)]" : ""
                  }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-full text-[#8a7a55] hover:text-[#1b261b] transition"
              >
                {showPassword ? (
                  <EyeOff size={16} />
                ) : (
                  <Eye size={16} />
                )}
              </button>
            </div>
            {errors.password && (
              <p className="text-xs text-[#9f2d20] mt-1.5">{errors.password}</p>
            )}
          </div>

          {/* Forgot password */}
          <div className="flex justify-end -mt-2">
            <Link
              href="/forgot-password"
              className="inline-flex items-center min-h-10 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1b4d23] hover:text-[#8a6820] transition"
            >
              Forgot password?
            </Link>
          </div>

          {/* API Error */}
          {error && (
            <div className="bg-[#9f2d20]/[0.06] border border-[#9f2d20]/20 text-[#9f2d20] text-sm rounded-2xl px-4 py-3 flex items-center gap-2">
              <div className="w-5 h-5 rounded-full bg-[#9f2d20]/10 flex items-center justify-center shrink-0">
                <span className="text-xs font-bold">!</span>
              </div>
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="np-btn-primary np-btn-block cursor-pointer"
          >
            {loading ? (
              <>
                Signing in...
              </>
            ) : (
              <>
                Sign In
                <ArrowRight size={16} />
              </>
            )}
          </button>

          {/* WhatsApp OTP */}
          <button
            type="button"
            onClick={onUseOtp}
            className="np-btn-outline np-btn-sm np-btn-block min-h-11 px-4 cursor-pointer"
          >
            <Phone size={16} className="text-[#b8913a]" />
            Continue with phone number
          </button>

          {/* Google Sign-In */}
          <GoogleSignInButton />
        </div>
      </div>
    );
  },
);

export default LoginForm;
