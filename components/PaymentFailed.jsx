"use client";
import { motion } from "framer-motion";
import { XCircle, RefreshCw, Home, Phone, AlertTriangle } from "lucide-react";
import Link from "next/link";

const PaymentFailed = () => {
  const failureReasons = [
    "Insufficient funds in your account",
    "Card declined by issuing bank",
    "Network timeout during transaction",
    "Invalid card details entered",
  ];

  const randomReason =
    failureReasons[Math.floor(Math.random() * failureReasons.length)];

  return (
    <div className="np-page np-page-offset np-grain overflow-hidden flex items-center justify-center px-4 pb-16 md:pb-24">
      {/* soft golden halo behind the card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[520px] rounded-full blur-3xl bg-[#e2c47a]/20"
      />
      <div className="np-card relative w-full text-center max-w-lg mx-auto px-6 py-10 sm:px-10 sm:py-12">
        {/* ❌ Failed Icon */}
        <motion.div
          initial={{ scale: 0, rotate: 180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 15 }}
          className="relative mx-auto w-24 h-24 sm:w-28 sm:h-28 mb-8"
        >
          <motion.div
            className="absolute inset-0 bg-[#9f2d20]/12 rounded-full"
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 1.5, repeat: 2 }}
          />
          <div className="relative w-full h-full bg-gradient-to-br from-[#b5432f] to-[#7f2418] rounded-full flex items-center justify-center ring-1 ring-[#9f2d20]/30 shadow-[0_24px_48px_-20px_rgba(127,36,24,0.7)]">
            <XCircle className="w-12 h-12 sm:w-14 sm:h-14 text-[#fff5ef]" strokeWidth={1.6} />
          </div>
        </motion.div>

        {/* ❌ Text */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="np-eyebrow">Payment Status</div>
          <h1 className="np-display text-3xl sm:text-4xl mb-4">
            Payment Failed
          </h1>
          <p className="np-lead mb-2">
            We couldn't process your payment
          </p>
          <p className="text-sm text-[#5f6b5c]">
            Don't worry, no amount has been deducted
          </p>
        </motion.div>

        {/* ⚠️ Custom Card (Tailwind) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-8 rounded-2xl border border-[#9f2d20]/20 bg-[#9f2d20]/5 p-4"
        >
          <div className="flex items-start gap-3 text-left">
            <AlertTriangle className="w-5 h-5 shrink-0 text-[#9f2d20] mt-0.5" strokeWidth={1.8} />
            <div>
              <p className="font-semibold text-sm text-[#9f2d20]">
                Reason for failure:
              </p>
              <p className="text-sm text-[#5f6b5c] mt-1">{randomReason}</p>
            </div>
          </div>
        </motion.div>

        {/* 🧾 Reference */}
        <motion.div
          className="np-panel mt-4 px-4 py-3.5"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6b5a35]">
            Reference ID:{" "}
            <span className="font-mono text-sm font-medium normal-case tracking-normal break-all text-[#1b261b]">
              REF{Date.now().toString().slice(-8)}
            </span>
          </p>
        </motion.div>

        {/* 🔘 Buttons (Tailwind Only) */}
        <motion.div
          className="mt-8 flex flex-col gap-3"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <Link
            href="/checkout"
            className="np-btn-primary np-btn-block"
          >
            <RefreshCw className="w-4 h-4" />
            Try Again
          </Link>

          <div className="grid sm:grid-cols-2 gap-3">
            <Link
              href="/"
              className="np-btn-outline np-btn-sm justify-center"
            >
              <Home className="w-4 h-4" />
              Go Home
            </Link>

            <Link
              href="/contact"
              className="np-btn-outline np-btn-sm justify-center"
            >
              <Phone className="w-4 h-4" />
              Contact Support
            </Link>
          </div>
        </motion.div>

        {/* 💡 Suggestions */}
        <motion.div
          className="mt-8 pt-7 border-t border-[#b8913a]/15 text-left"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6b5a35] mb-3">You can try:</p>
          <ul className="space-y-2.5 text-sm text-[#526050]">
            {[
              "Using a different payment method",
              "Checking your card details",
              "Contacting your bank for authorization",
              "Trying again after a few minutes",
            ].map((item, i) => (
              <li key={i} className="flex items-center gap-3">
                <span className="w-1.5 h-1.5 shrink-0 rotate-45 bg-[#b8913a]" />
                {item}
              </li>
            ))}
          </ul>
        </motion.div>

        {/* ☎️ Help */}
        <motion.p
          className="mt-8 text-xs leading-relaxed text-[#8a7a55]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
        >
          If the amount was deducted, it will be refunded within 5–7 business
          days.
          <br />
          For immediate assistance, call{" "}
          <span className="text-[#1b261b] font-semibold">1800-XXX-XXXX</span>
        </motion.p>
      </div>
    </div>
  );
};

export default PaymentFailed;
