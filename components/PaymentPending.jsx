"use client";

import { motion } from "framer-motion";
import {
  Clock,
  RefreshCw,
  CheckCircle2,
  HomeIcon,
} from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";

const PaymentPending = () => {
  // Simulate background status check
  useEffect(() => {
    const timeout = setTimeout(() => {
      const random = Math.random();
      if (random > 0.5) {
      }
    }, 4000);

    return () => clearTimeout(timeout);
  }, []);

  const steps = [
    "Initiating payment",
    "Verifying transaction",
    "Waiting for bank confirmation",
    "Finalizing status",
  ];

  return (
    <div className="np-page np-page-offset np-grain overflow-hidden flex items-center justify-center px-4 pb-16 md:pb-24">
      {/* soft golden halo behind the card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[520px] rounded-full blur-3xl bg-[#e2c47a]/25"
      />
      <div className="np-card relative w-full text-center max-w-lg mx-auto px-6 py-10 sm:px-10 sm:py-12">
        {/* ⏳ Pending Icon */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 15 }}
          className="relative mx-auto w-24 h-24 sm:w-28 sm:h-28 mb-8"
        >
          <motion.div
            className="absolute inset-0 bg-[#e2c47a]/35 rounded-full"
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          />
          <div className="relative w-full h-full bg-gradient-to-br from-[#f0d790] via-[#c9a148] to-[#8a6820] rounded-full flex items-center justify-center ring-1 ring-[#b8913a]/40 shadow-[0_24px_48px_-20px_rgba(138,104,32,0.75)]">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            >
              <Clock className="w-12 h-12 sm:w-14 sm:h-14 text-[#fffdf8]" strokeWidth={1.6} />
            </motion.div>
          </div>
        </motion.div>

        {/* 📝 Text */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="np-eyebrow">Payment Status</div>
          <h1 className="np-display text-3xl sm:text-4xl mb-4">
            Payment <em>Pending</em>
          </h1>
          <p className="np-lead mb-2">
            Your payment is being processed
          </p>
          <p className="text-sm text-[#5f6b5c]">
            Please wait while we confirm the transaction
          </p>
        </motion.div>

        {/* 🔄 Processing Status (NEW) */}
        <motion.div
          className="np-panel mt-8 p-5 sm:p-6 text-left"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-4 h-4 text-[#8a6820]" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8a6820]">
              Checking payment status
            </span>
          </div>

          <ul className="space-y-3 text-sm">
            {steps.map((step, index) => (
              <motion.li
                key={index}
                className="flex items-center gap-2.5 text-[#526050]"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 + index * 0.2 }}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 text-[#b8913a]" strokeWidth={1.8} />
                {step}
              </motion.li>
            ))}
          </ul>
        </motion.div>

        {/* 🧾 Transaction Info */}
        <motion.div
          className="mt-4 rounded-[1.25rem] border border-[#b8913a]/20 bg-[#faf6ee] px-4 py-3.5"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6b5a35]">
            Transaction ID:{" "}
            <span className="font-mono text-sm font-medium normal-case tracking-normal break-all text-[#1b261b]">
              TXN{Date.now().toString().slice(-8)}
            </span>
          </p>
        </motion.div>

        {/* 🔘 Buttons */}
        <motion.div
          className="mt-8 flex flex-col sm:flex-row gap-3 justify-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          <button
            onClick={() => navigate("/payment-pending")}
            className="np-btn-gold np-btn-sm justify-center cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh Status
          </button>

          <Link
            href="/"
            className="np-btn-outline np-btn-sm justify-center"
          >
            <HomeIcon className="w-4 h-4" />
            Go to Home
          </Link>
        </motion.div>

        {/* ℹ️ Help */}
        <motion.p
          className="mt-6 text-xs leading-relaxed text-[#8a7a55]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
        >
          Payment confirmation may take a few moments.
          <br />
          If it fails, you will be redirected automatically.
        </motion.p>
      </div>
    </div>
  );
};

export default PaymentPending;
