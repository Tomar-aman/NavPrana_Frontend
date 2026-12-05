"use client";

import { useState } from "react";
import { X, Lock, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

const ResetPasswordModal = ({ isOpen, email, onClose, onSubmit }) => {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!password || !confirmPassword) {
      toast.warning("Please fill all fields");
      return;
    }
    if (password.length < 8) {
      toast.warning("Password must be at least 8 characters");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    try {
      setLoading(true);
      await onSubmit(password, confirmPassword);
      setPassword("");
      setConfirmPassword("");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-[#12201a]/60 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Modal card */}
          <motion.div
            className="np-modal relative w-full max-w-sm overflow-hidden z-10"
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            {/* Top accent bar */}
            <div className="h-1 w-full bg-gradient-to-r from-[#8a6820] via-[#e2c47a] to-[#8a6820]" />

            <div className="p-6 pt-9 sm:p-8 sm:pt-10">
              {/* Close button */}
              <button
                onClick={onClose}
                className="absolute right-3 top-4 w-10 h-10 flex items-center justify-center rounded-full ring-1 ring-[#b8913a]/30 text-[#6b5a35] hover:text-[#1b261b] hover:bg-[#f3e6c2]/50 transition-all cursor-pointer"
              >
                <X size={16} />
              </button>

              {/* Icon + title */}
              <div className="text-center mb-7">
                <div className="np-medallion w-12 h-12 mx-auto mb-4">
                  <ShieldCheck size={20} strokeWidth={1.6} />
                </div>
                <h2 className="np-display text-2xl">
                  Reset <em>Password</em>
                </h2>
                <p className="text-xs text-[#5f6b5c] mt-2 leading-relaxed">
                  Setting new password for{" "}
                  <span className="font-semibold text-[#1b261b] break-all">{email}</span>
                </p>
              </div>

              <div className="space-y-4">
                {/* New Password */}
                <div>
                  <label className="np-label">
                    New Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8a7a55]" />
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="Min. 8 characters"
                      className="np-input pl-10 pr-10"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-0 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center text-[#8a7a55] hover:text-[#1b261b] transition-colors"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="np-label">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8a7a55]" />
                    <input
                      type={showConfirm ? "text" : "password"}
                      placeholder="Re-enter your password"
                      className={`np-input pl-10 pr-10 ${confirmPassword && confirmPassword !== password
                          ? "border-[#9f2d20] focus:shadow-[0_0_0_4px_rgba(159,45,32,0.12)]"
                          : ""
                        }`}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm(!showConfirm)}
                      className="absolute right-0 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center text-[#8a7a55] hover:text-[#1b261b] transition-colors"
                    >
                      {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {confirmPassword && confirmPassword !== password && (
                    <p className="text-xs text-[#9f2d20] mt-1.5">Passwords do not match</p>
                  )}
                </div>

                {/* Submit */}
                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="np-btn-primary np-btn-block cursor-pointer mt-1"
                >
                  {loading ? (
                    <span className="animate-pulse">Resetting...</span>
                  ) : (
                    <><ShieldCheck size={15} /> Reset Password</>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ResetPasswordModal;
