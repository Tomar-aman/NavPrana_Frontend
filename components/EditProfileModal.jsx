"use client";

import { useState, useRef, useEffect } from "react";
import { X, Camera, User, Mail, Phone } from "lucide-react";
import { toast } from "sonner";
import { useDispatch } from "react-redux";
import { updateProfile } from "@/redux/features/profileSlice";
import { validateEmail } from "@/lib/validators";

const EditProfileModal = ({ isOpen, onClose, profile }) => {
  const dispatch = useDispatch();
  const fileInputRef = useRef(null);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (profile) {
      setFirstName(profile.first_name || "");
      setLastName(profile.last_name || "");
      setEmail(profile.email || "");
      setPhone(profile.phone_number || "");
      setPreview(profile.profile_picture || null);
    }
  }, [profile, isOpen]);

  if (!isOpen) return null;

  // Phone sign-ups may have no email yet; one can be added, never changed.
  const canAddEmail = !profile?.email;

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be under 5MB");
      return;
    }
    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const initials =
    firstName
      ?.split(" ")
      .map((n) => n[0])
      .join("") || "U";

  const validate = () => {
    const errs = {};
    if (!firstName.trim()) errs.firstName = "First name is required";
    if (!phone.trim()) errs.phone = "Phone number is required";
    else if (!/^\d{10}$/.test(phone.replace(/\s/g, "")))
      errs.phone = "Enter valid 10-digit phone number";
    if (canAddEmail) {
      const emailError = validateEmail(email, { required: false });
      if (emailError) errs.email = emailError;
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    try {
      setIsSubmitting(true);
      const fd = new FormData();
      fd.append("first_name", firstName);
      fd.append("last_name", lastName);
      fd.append("phone_number", phone);
      if (canAddEmail && email.trim()) fd.append("email", email.trim());
      if (selectedFile) fd.append("profile_picture", selectedFile);

      await dispatch(updateProfile(fd)).unwrap();
      toast.success("Profile updated successfully");
      handleClose();
    } catch (err) {
      toast.error(
        Object.values(err)?.[0]?.[0] || err?.message || "Failed to update profile"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setSelectedFile(null);
    setErrors({});
    setIsSubmitting(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-[#12201a]/60 backdrop-blur-sm">
      <div className="np-modal w-full max-w-md max-h-[calc(100dvh-2rem)] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-5 sm:px-7 pt-6 pb-5 border-b border-[#b8913a]/15">
          <div>
            <div className="np-eyebrow np-eyebrow--left mb-2">My Account</div>
            <h2 className="np-display text-2xl">Edit Profile</h2>
          </div>
          <button
            onClick={handleClose}
            className="w-10 h-10 shrink-0 rounded-full ring-1 ring-[#b8913a]/30 flex items-center justify-center text-[#6b5a35] hover:bg-[#f3e6c2]/50 hover:text-[#1b261b] transition cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-5 sm:px-7 py-6 space-y-5 overflow-y-auto">
          {/* Avatar */}
          <div className="flex justify-center">
            <div className="relative">
              <div className="rounded-full p-[3px] bg-gradient-to-br from-[#f0d790] via-[#c9a148] to-[#8a6820]">
                <div className="rounded-full p-[3px] bg-[#fffdf8]">
                <div className="w-20 h-20 rounded-full bg-[#f2eadb] flex items-center justify-center text-xl font-bold overflow-hidden">
                  {preview ? (
                    <img
                      src={preview}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-[#8a6820]">{initials}</span>
                  )}
                </div>
                </div>
              </div>
              <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="absolute -bottom-1 -right-1 w-10 h-10 flex items-center justify-center rounded-full bg-gradient-to-br from-[#2d6e2d] to-[#173d1d] text-[#fbf5e6] ring-2 ring-[#fffdf8] shadow-[0_10px_22px_-10px_rgba(23,61,29,0.9)] hover:brightness-110 transition cursor-pointer"
              >
                <Camera size={15} />
              </button>
            </div>
          </div>

          {/* Name row */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="np-label">
                First Name *
              </label>
              <div className="relative">
                <User
                  size={15}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#b8913a]"
                />
                <input
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="First name"
                  className={`np-input pl-10 pr-3 ${errors.firstName ? "border-[#9f2d20]/60" : ""
                    }`}
                />
              </div>
              {errors.firstName && (
                <p className="text-[#9f2d20] text-xs mt-1.5">{errors.firstName}</p>
              )}
            </div>
            <div>
              <label className="np-label">
                Last Name
              </label>
              <div className="relative">
                <User
                  size={15}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#b8913a]"
                />
                <input
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Last name"
                  className="np-input pl-10 pr-3"
                />
              </div>
            </div>
          </div>

          {/* Email — read-only once set */}
          <div>
            <label className="np-label">
              Email
            </label>
            <div className="relative">
              <Mail
                size={15}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#b8913a] z-10"
              />
              {canAddEmail ? (
                <input
                  type="email"
                  value={email}
                  placeholder="you@example.com"
                  onChange={(e) => setEmail(e.target.value)}
                  className="np-input pl-10 pr-3"
                />
              ) : (
                <input
                  value={email}
                  disabled
                  className="np-input pl-10 pr-3"
                />
              )}
            </div>
            {errors.email ? (
              <p className="text-[11px] text-[#9f2d20] mt-1.5">{errors.email}</p>
            ) : (
              <p className="text-[11px] text-[#8a7a55] mt-1.5">
                {canAddEmail ? "Optional — for order updates and invoices. Can't be changed later." : "Email cannot be changed"}
              </p>
            )}
          </div>

          {/* Phone */}
          <div>
            <label className="np-label">
              Phone Number *
            </label>
            <div className="relative">
              <Phone
                size={15}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#b8913a]"
              />
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit phone number"
                className={`np-input pl-10 pr-3 ${errors.phone ? "border-[#9f2d20]/60" : ""
                  }`}
              />
            </div>
            {errors.phone && (
              <p className="text-[#9f2d20] text-xs mt-1.5">{errors.phone}</p>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-7 py-4 border-t border-[#b8913a]/15 bg-[#faf6ee] flex flex-col sm:flex-row gap-2.5 sm:gap-3">
          <button
            onClick={handleClose}
            disabled={isSubmitting}
            className="np-btn-outline np-btn-sm np-btn-block sm:flex-1 cursor-pointer disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="np-btn-primary np-btn-sm np-btn-block sm:flex-1 cursor-pointer disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditProfileModal;
