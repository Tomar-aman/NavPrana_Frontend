"use client";

import { useState, useRef } from "react";
import { Star, X, Upload, ImagePlus, Video } from "lucide-react";
import { toast } from "sonner";
import { useDispatch } from "react-redux";
import { addReview } from "@/redux/features/reviewSlice";

const ratingLabels = ["", "Poor", "Fair", "Good", "Very Good", "Excellent"];

const AddReviewModal = ({
  isOpen,
  onClose,
  orderId,
  productName,
  productImage,
  productId,
}) => {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [mediaFiles, setMediaFiles] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef(null);
  const dispatch = useDispatch();

  if (!isOpen) return null;

  const activeRating = hoverRating || rating;

  /* ---------------- FILE UPLOAD ---------------- */

  const handleFileChange = (e) => {
    const files = e.target.files;
    if (!files) return;

    const newFiles = [];
    const MAX_FILE_SIZE = 10 * 1024 * 1024;

    Array.from(files).forEach((file) => {
      if (mediaFiles.length + newFiles.length >= 5) {
        toast.error("Maximum 5 files allowed");
        return;
      }

      const isImage = file.type.startsWith("image/");
      const isVideo = file.type.startsWith("video/");

      if (!isImage && !isVideo) {
        toast.error("Only images or videos are allowed");
        return;
      }

      if (file.size > MAX_FILE_SIZE) {
        toast.error(`"${file.name}" exceeds 10MB limit`);
        return;
      }

      newFiles.push({
        file,
        preview: URL.createObjectURL(file),
        type: isImage ? "image" : "video",
      });
    });

    setMediaFiles((prev) => [...prev, ...newFiles]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeMedia = (index) => {
    URL.revokeObjectURL(mediaFiles[index].preview);
    setMediaFiles((prev) => prev.filter((_, i) => i !== index));
  };

  /* ---------------- SUBMIT ---------------- */

  const handleSubmit = async () => {
    if (!rating) {
      toast.error("Please select a rating");
      return;
    }
    if (!reviewText.trim()) {
      toast.error("Please write a review");
      return;
    }
    if (reviewText.trim().length < 10) {
      toast.error("Review must be at least 10 characters");
      return;
    }

    try {
      setIsSubmitting(true);
      const formData = new FormData();
      formData.append("product", productId);
      formData.append("rating", rating);
      formData.append("review", reviewText);
      mediaFiles.forEach((media) => formData.append("media_files", media.file));

      const response = await dispatch(addReview(formData)).unwrap();
      toast.success(response?.message || "Review submitted!");
      handleClose();
    } catch (error) {
      toast.error(error?.error || error?.message || "Failed to submit review");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    mediaFiles.forEach((m) => URL.revokeObjectURL(m.preview));
    setRating(0);
    setHoverRating(0);
    setReviewText("");
    setMediaFiles([]);
    setIsSubmitting(false);
    onClose();
  };

  /* ---------------- UI ---------------- */

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-[#12201a]/60 backdrop-blur-sm">
      <div className="np-modal w-full max-w-md max-h-[calc(100dvh-2rem)] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-5 sm:px-7 pt-6 pb-5 border-b border-[#b8913a]/15">
          <div>
            <div className="np-eyebrow np-eyebrow--left mb-2">Your Thoughts</div>
            <h2 className="np-display text-2xl">Write a Review</h2>
          </div>
          <button
            onClick={handleClose}
            className="w-10 h-10 shrink-0 rounded-full ring-1 ring-[#b8913a]/30 flex items-center justify-center text-[#6b5a35] hover:bg-[#f3e6c2]/50 hover:text-[#1b261b] transition cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-5 sm:px-7 py-6 space-y-6 overflow-y-auto">
          {/* Product */}
          <div className="np-panel flex items-center gap-3.5 p-3">
            <div className="shrink-0 rounded-xl bg-[#fffdf8] p-1 ring-1 ring-[#b8913a]/35">
              <img
                src={productImage}
                alt={productName}
                className="w-12 h-12 rounded-lg object-cover"
              />
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-sm text-[#1b261b] leading-tight">
                {productName}
              </p>
              <p className="text-[11px] uppercase tracking-[0.14em] text-[#8a6820] mt-1 break-all">
                Order #{orderId}
              </p>
            </div>
          </div>

          {/* Rating */}
          <div>
            <p className="np-label">Rating</p>
            <div className="flex flex-wrap items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="p-1.5 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#b8913a]/50 transition-transform hover:scale-110 cursor-pointer"
                >
                  <Star
                    strokeWidth={1.5}
                    className={`w-7 h-7 transition-colors ${activeRating >= star
                      ? "fill-[#b8913a] text-[#b8913a]"
                      : "text-[#e2d3ad]"
                      }`}
                  />
                </button>
              ))}
              {activeRating > 0 && (
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8a6820] ml-2">
                  {ratingLabels[activeRating]}
                </span>
              )}
            </div>
          </div>

          {/* Review text */}
          <div>
            <p className="np-label">Your Review</p>
            <textarea
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder="What did you like or dislike about this product?"
              maxLength={1000}
              className="np-input min-h-[110px] resize-none leading-relaxed"
            />
            <div className="flex justify-between mt-1.5">
              <p className="text-[11px] text-[#8a7a55]">Min 10 characters</p>
              <p className="text-[11px] text-[#8a7a55] tabular-nums">
                {reviewText.length}/1000
              </p>
            </div>
          </div>

          {/* Media upload */}
          <div>
            <p className="np-label">
              Photos & Videos{" "}
              <span className="normal-case tracking-normal font-normal text-[#8a7a55]">(optional)</span>
            </p>

            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*,video/*"
              onChange={handleFileChange}
              className="hidden"
            />

            <div className="flex gap-2 flex-wrap">
              {mediaFiles.map((media, index) => (
                <div
                  key={index}
                  className="relative w-16 h-16 rounded-xl overflow-hidden ring-1 ring-[#b8913a]/35 group"
                >
                  {media.type === "image" ? (
                    <img
                      src={media.preview}
                      className="w-full h-full object-cover"
                      alt="Upload preview"
                    />
                  ) : (
                    <div className="w-full h-full bg-[#f2eadb] flex items-center justify-center">
                      <Video size={20} className="text-[#8a6820]" />
                    </div>
                  )}
                  <button
                    onClick={() => removeMedia(index)}
                    className="absolute inset-0 bg-[#12201a]/50 flex items-center justify-center opacity-0 group-hover:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100 pointer-coarse:bg-[#12201a]/30 transition cursor-pointer"
                  >
                    <X size={16} className="text-[#fbf5e6]" />
                  </button>
                </div>
              ))}

              {mediaFiles.length < 5 && (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-16 h-16 rounded-xl border border-dashed border-[#b8913a]/50 bg-[#faf6ee] flex flex-col items-center justify-center gap-0.5 hover:border-[#b8913a] hover:bg-[#f3e6c2]/40 transition cursor-pointer"
                >
                  <ImagePlus size={18} className="text-[#8a6820]" />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8a6820]">Add</span>
                </button>
              )}
            </div>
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
            {isSubmitting ? "Submitting..." : "Submit Review"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddReviewModal;
