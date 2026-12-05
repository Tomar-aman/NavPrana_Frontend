"use client";

import { motion } from "framer-motion";
import { Package, Clock, Truck, CheckCircle2, XCircle, RotateCcw } from "lucide-react";

/**
 * Supported status values:
 * "Placed" | "Processing" | "Shipped" | "Delivered" | "Returned" | "Cancelled" | "Failed"
 */
const OrderProgress = ({ status }) => {

  const steps = [
    { key: "Accepted", label: "Accepted", icon: Package },
    { key: "Processing", label: "Processing", icon: Clock },
    { key: "Shipped", label: "Shipped", icon: Truck },
    { key: "Delivered", label: "Delivered", icon: CheckCircle2 },
  ];

  const isCancelled = status === "Cancelled";
  const isFailed = status === "Failed";
  // A returned order went all the way to the customer first.
  const isReturned = status === "Returned";

  const currentIndex = isReturned
    ? steps.length - 1
    : steps.findIndex((s) => s.key === status);

  // 🔒 Fallback for safety
  const safeIndex = currentIndex === -1 ? 0 : currentIndex;

  return (
    <div className="relative w-full min-w-[17rem] mt-8">
      {/* BACKGROUND LINE */}
      <div className="absolute top-[21px] left-0 right-0 h-0.5 bg-[#b8913a]/20 rounded-full" />

      {/* ACTIVE LINE (only if not cancelled / failed) */}
      {!isCancelled && !isFailed && (
        <motion.div
          className="absolute top-[21px] left-0 h-0.5 rounded-full bg-gradient-to-r from-[#8a6820] via-[#b8913a] to-[#e2c47a] shadow-[0_0_10px_rgba(226,196,122,0.6)]"
          initial={{ width: 0 }}
          animate={{
            width: `${(safeIndex / (steps.length - 1)) * 100}%`,
          }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
        />
      )}

      {/* STEPS */}
      <div className="relative flex justify-between">
        {steps.map((step, index) => {
          const isCompleted = !isCancelled && !isFailed && index <= safeIndex;

          return (
            <div key={step.key} className="flex flex-col items-center z-10">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{
                  type: "spring",
                  stiffness: 300,
                  damping: 20,
                  delay: index * 0.1,
                }}
                className={`w-11 h-11 rounded-full flex items-center justify-center ring-4 ring-[#fffdf8]
                  ${isCompleted
                    ? "bg-gradient-to-br from-[#f0d790] via-[#c9a148] to-[#a7822f] text-[#12201a] shadow-[0_10px_22px_-10px_rgba(184,145,58,0.9),inset_0_1px_0_rgba(255,255,255,0.5)]"
                    : "bg-[#fffdf8] border border-[#b8913a]/30 text-[#b8913a]/60"
                  }`}
              >
                <step.icon size={18} strokeWidth={1.8} />
              </motion.div>

              <span
                className={`text-[10px] sm:text-[11px] mt-3 font-semibold uppercase tracking-[0.12em] sm:tracking-[0.14em] ${isCompleted ? "text-[#1b3324]" : "text-[#a39a85]"
                  }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* CANCELLED / FAILED STATE */}
      {(isCancelled || isFailed) && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mt-7 mx-auto w-fit flex items-center justify-center gap-2 rounded-full bg-[#9f2d20]/[0.06] ring-1 ring-[#9f2d20]/25 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#9f2d20]"
        >
          <XCircle size={15} />
          {isCancelled ? "Order Cancelled" : "Payment Failed"}
        </motion.div>
      )}

      {/* RETURNED STATE */}
      {isReturned && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mt-7 mx-auto w-fit flex items-center justify-center gap-2 rounded-full bg-[#f3e6c2]/50 ring-1 ring-[#b8913a]/35 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#8a6820]"
        >
          <RotateCcw size={15} />
          Order Returned
        </motion.div>
      )}
    </div>
  );
};

export default OrderProgress;
