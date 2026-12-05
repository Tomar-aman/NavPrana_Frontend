"use client";

import { useState } from "react";
import { X, Eye, EyeOff, Lock } from "lucide-react";

const ChangePasswordModal = ({
  isOpen,
  oldPassword,
  newPassword,
  confirmPassword,
  setOldPassword,
  setNewPassword,
  setConfirmPassword,
  showOldPassword,
  showNewPassword,
  showConfirmPassword,
  setShowOldPassword,
  setShowNewPassword,
  setShowConfirmPassword,
  onClose,
  onSubmit,
}) => {
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const validate = () => {
    const errs = {};

    if (!oldPassword.trim()) errs.old = "Current password is required";

    if (!newPassword.trim()) errs.new = "New password is required";
    else if (newPassword.length < 8)
      errs.new = "Password must be at least 8 characters";

    if (!confirmPassword.trim()) errs.confirm = "Please confirm your password";
    else if (newPassword !== confirmPassword)
      errs.confirm = "Passwords do not match";

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setIsSubmitting(true);
    try {
      await onSubmit();
    } catch {
      // handled by parent
    } finally {
      setIsSubmitting(false);
    }
  };

  const PasswordField = ({
    label,
    value,
    onChange,
    show,
    onToggle,
    placeholder,
    error,
    errorKey,
  }) => (
    <div>
      <label className="np-label">
        {label}
      </label>
      <div className="relative">
        <Lock
          size={15}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#b8913a]"
        />
        <input
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            if (errors[errorKey])
              setErrors({ ...errors, [errorKey]: undefined });
          }}
          placeholder={placeholder}
          className={`np-input pl-10 pr-12 ${error ? "border-[#9f2d20]/60" : ""
            }`}
        />
        <button
          type="button"
          onClick={onToggle}
          className="absolute right-1 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-full text-[#8a7a55] hover:text-[#1b261b] transition cursor-pointer"
        >
          {show ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
      {error && <p className="text-[#9f2d20] text-xs mt-1.5">{error}</p>}
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-[#12201a]/60 backdrop-blur-sm">
      <div className="np-modal w-full max-w-md max-h-[calc(100dvh-2rem)] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 sm:px-7 pt-6 pb-5 border-b border-[#b8913a]/15">
          <div className="flex items-center gap-3">
            <span className="np-medallion w-10 h-10">
              <Lock size={16} strokeWidth={1.7} />
            </span>
            <h2 className="np-display text-xl sm:text-2xl">
              Change Password
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 shrink-0 rounded-full ring-1 ring-[#b8913a]/30 flex items-center justify-center text-[#6b5a35] hover:bg-[#f3e6c2]/50 hover:text-[#1b261b] transition cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col min-h-0">
          <div className="px-5 sm:px-7 py-6 space-y-4 overflow-y-auto">
            <PasswordField
              label="Current Password *"
              value={oldPassword}
              onChange={setOldPassword}
              show={showOldPassword}
              onToggle={() => setShowOldPassword(!showOldPassword)}
              placeholder="Enter current password"
              error={errors.old}
              errorKey="old"
            />

            <PasswordField
              label="New Password *"
              value={newPassword}
              onChange={setNewPassword}
              show={showNewPassword}
              onToggle={() => setShowNewPassword(!showNewPassword)}
              placeholder="Min 8 characters"
              error={errors.new}
              errorKey="new"
            />

            <PasswordField
              label="Confirm Password *"
              value={confirmPassword}
              onChange={setConfirmPassword}
              show={showConfirmPassword}
              onToggle={() => setShowConfirmPassword(!showConfirmPassword)}
              placeholder="Re-enter new password"
              error={errors.confirm}
              errorKey="confirm"
            />
          </div>

          {/* Footer */}
          <div className="px-5 sm:px-7 py-4 border-t border-[#b8913a]/15 bg-[#faf6ee] flex flex-col sm:flex-row gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="np-btn-outline np-btn-sm np-btn-block sm:flex-1 cursor-pointer disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="np-btn-primary np-btn-sm np-btn-block sm:flex-1 cursor-pointer disabled:cursor-not-allowed"
            >
              {isSubmitting ? "Updating..." : "Update Password"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChangePasswordModal;
