"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Sparkles } from "lucide-react";

const PaymentSuccess = ({
  title = "Payment Successful!",
  subtitle = "Thank you for your order",
  transactionId,
  onRedirect,
}) => {
  const [showConfetti, setShowConfetti] = useState(true);

  useEffect(() => {
    // Auto-redirect after 4 seconds (caller provides the redirect fn)
    const redirectTimer = onRedirect ? setTimeout(onRedirect, 4000) : null;

    // Stop confetti after 2.5s
    const confettiTimer = setTimeout(() => {
      setShowConfetti(false);
    }, 2500);

    return () => {
      if (redirectTimer) clearTimeout(redirectTimer);
      clearTimeout(confettiTimer);
    };
  }, [onRedirect]);

  return (
    <div className="np-page np-page-offset np-grain overflow-hidden flex items-center justify-center px-4 pb-16 md:pb-24">
      {/* soft golden halo behind the card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[520px] rounded-full blur-3xl bg-[#e2c47a]/25"
      />
      <main className="relative w-full">
        <div className="np-card text-center max-w-lg mx-auto px-6 py-10 sm:px-10 sm:py-12">
          {/* 🎉 Confetti */}
          {showConfetti && (
            <div className="fixed inset-0 pointer-events-none overflow-hidden">
              {[...Array(50)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-2.5 h-2.5 rounded-full"
                  style={{
                    left: `${Math.random() * 100}%`,
                    backgroundColor: [
                      "#b8913a",
                      "#e2c47a",
                      "#2d6e2d",
                      "#f0d790",
                      "#1b4d23",
                    ][Math.floor(Math.random() * 5)],
                  }}
                  initial={{
                    top: -20,
                    opacity: 1,
                    scale: Math.random() * 0.5 + 0.5,
                    rotate: 0,
                  }}
                  animate={{
                    top: "100vh",
                    opacity: 0,
                    rotate: Math.random() * 360,
                  }}
                  transition={{
                    duration: Math.random() * 2 + 1.5,
                    delay: Math.random() * 0.5,
                    ease: "easeOut",
                  }}
                />
              ))}
            </div>
          )}

          {/* ✅ Success Icon */}
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{
              type: "spring",
              stiffness: 200,
              damping: 15,
              delay: 0.2,
            }}
            className="relative mx-auto w-24 h-24 sm:w-28 sm:h-28 mb-8"
          >
            <motion.div
              className="absolute inset-0 bg-[#e2c47a]/35 rounded-full"
              initial={{ scale: 0 }}
              animate={{ scale: [1, 1.2, 1] }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
            <div className="relative w-full h-full bg-gradient-to-br from-[#2d6e2d] to-[#173d1d] rounded-full flex items-center justify-center ring-1 ring-[#e2c47a]/50 shadow-[0_24px_48px_-20px_rgba(23,61,29,0.85)]">
              <CheckCircle2 className="w-12 h-12 sm:w-14 sm:h-14 text-[#f3e6c2]" strokeWidth={1.6} />
            </div>

            {/* ✨ Sparkles */}
            <motion.div
              className="absolute -top-2 -right-2"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.6 }}
            >
              <Sparkles className="w-7 h-7 text-[#b8913a]" strokeWidth={1.6} />
            </motion.div>

            <motion.div
              className="absolute -bottom-1 -left-3"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.8 }}
            >
              <Sparkles className="w-5 h-5 text-[#e2c47a]" strokeWidth={1.6} />
            </motion.div>
          </motion.div>

          {/* 📝 Text */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <div className="np-eyebrow">Thank You</div>
            <h1 className="np-display text-3xl sm:text-4xl mb-4">
              <em>{title}</em>
            </h1>
            <p className="np-lead mb-3">
              {subtitle}
            </p>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8a7a55]">
              Redirecting to order details...
            </p>
          </motion.div>

          {/* ⏳ Loading Dots */}
          <motion.div
            className="flex justify-center gap-2 mt-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
          >
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                className="w-2 h-2 bg-[#b8913a] rounded-full"
                animate={{
                  scale: [1, 1.3, 1],
                  opacity: [0.5, 1, 0.5],
                }}
                transition={{
                  duration: 1,
                  repeat: Infinity,
                  delay: i * 0.2,
                }}
              />
            ))}
          </motion.div>

          {/* 🧾 Transaction Info */}
          <motion.div
            className="np-panel mt-8 px-4 py-3.5"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6b5a35]">
              Order ID:{" "}
              <span className="font-mono text-sm font-medium normal-case tracking-normal break-all text-[#1b261b]">
                {transactionId || `TXN${Date.now().toString().slice(-8)}`}
              </span>
            </p>
          </motion.div>
        </div>
      </main>
    </div>
  );
};

export default PaymentSuccess;
