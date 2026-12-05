"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Leaf,
  TreePine,
  Home,
  ArrowLeft,
  Sprout,
  Bird,
  Cloud,
  Wind,
} from "lucide-react";
// import { Button } from "@/components/ui/button";

export default function NotFound() {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  /* ------------------ ANIMATION DATA ------------------ */

  const leaves = Array.from({ length: 12 }, (_, i) => ({
    id: i,
    delay: i * 0.4,
    duration: 5 + Math.random() * 4,
    x: Math.random() * 100,
    size: 16 + Math.random() * 16,
  }));

  const clouds = Array.from({ length: 4 }, (_, i) => ({
    id: i,
    delay: i * 2,
    duration: 15 + Math.random() * 10,
    y: 10 + Math.random() * 20,
  }));

  const birds = Array.from({ length: 3 }, (_, i) => ({
    id: i,
    delay: i * 3,
    duration: 8 + Math.random() * 4,
    y: 15 + Math.random() * 25,
  }));

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.3,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 12,
      },
    },
  };

  const floatAnimation = {
    y: [-10, 10, -10],
    transition: {
      duration: 4,
      repeat: Infinity,
      ease: "easeInOut",
    },
  };

  /* ------------------ JSX ------------------ */

  return (
    <div className="relative min-h-screen overflow-hidden np-surface-dark np-on-dark np-grain">
      {/* Background Gradient — soft golden halo */}
      <motion.div
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[1000px] h-[640px] rounded-full bg-[#e2c47a]/12 blur-3xl"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 2 }}
      />

      {/* Animated Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Clouds */}
        {clouds.map((cloud) => (
          <motion.div
            key={cloud.id}
            className="absolute text-[#e9e1cc]/[0.07]"
            style={{ top: `${cloud.y}%` }}
            initial={{ x: "-10%", opacity: 0 }}
            animate={{ x: ["110%", "-10%"], opacity: [0, 0.6, 0.6, 0] }}
            transition={{
              duration: cloud.duration,
              delay: cloud.delay,
              repeat: Infinity,
              ease: "linear",
            }}
          >
            <Cloud className="w-16 h-16 md:w-24 md:h-24" strokeWidth={1.2} />
          </motion.div>
        ))}

        {/* Birds */}
        {birds.map((bird) => (
          <motion.div
            key={bird.id}
            className="absolute text-[#e9e1cc]/25"
            style={{ top: `${bird.y}%` }}
            initial={{ x: "-5%", opacity: 0 }}
            animate={{
              x: ["105%", "-5%"],
              y: [0, -20, 0, 20, 0],
              opacity: [0, 1, 1, 1, 0],
            }}
            transition={{
              duration: bird.duration,
              delay: bird.delay,
              repeat: Infinity,
              ease: "linear",
            }}
          >
            <Bird className="w-6 h-6 md:w-8 md:h-8" strokeWidth={1.4} />
          </motion.div>
        ))}

        {/* Leaves */}
        {leaves.map((leaf) => (
          <motion.div
            key={leaf.id}
            className="absolute text-[#e2c47a]/35"
            initial={{ y: -50, x: `${leaf.x}%`, rotate: 0, opacity: 0 }}
            animate={{
              y: ["0vh", "100vh"],
              x: [`${leaf.x}%`, `${leaf.x + (Math.random() - 0.5) * 20}%`],
              rotate: [0, 360, 720],
              opacity: [0, 1, 1, 0],
            }}
            transition={{
              duration: leaf.duration,
              delay: leaf.delay,
              repeat: Infinity,
              ease: "linear",
            }}
          >
            <Leaf style={{ width: leaf.size, height: leaf.size }} strokeWidth={1.4} />
          </motion.div>
        ))}

        {/* Wind */}
        <motion.div
          className="absolute top-1/3 left-0 text-[#e2c47a]/10"
          animate={{ x: ["-100%", "200%"], opacity: [0, 0.5, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
        >
          <Wind className="w-32 h-32" strokeWidth={1} />
        </motion.div>

        {/* Trees */}
        <TreePine className="absolute bottom-0 left-0 w-40 h-40 text-[#e2c47a]/[0.09]" strokeWidth={1.2} />
        <TreePine className="absolute bottom-0 right-0 w-48 h-48 text-[#e2c47a]/[0.09]" strokeWidth={1.2} />

        {/* Grass — a low golden glow along the ground */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#b8913a]/15 to-transparent" />
      </div>

      {/* Main Content */}
      <AnimatePresence>
        {isLoaded && (
          <motion.div
            className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 pt-28 pb-24 text-center"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <div className="np-eyebrow">Page not found</div>

            {/* 404 */}
            <motion.h1
              variants={itemVariants}
              className="np-numeral text-[110px] sm:text-[150px] md:text-[200px] tracking-[-0.06em] select-none"
            >
              404
            </motion.h1>

            <motion.div animate={floatAnimation} className="mt-4 md:mt-2">
              <div className="np-medallion np-medallion--dark w-16 h-16 md:w-20 md:h-20">
                <Sprout className="w-7 h-7 md:w-9 md:h-9" strokeWidth={1.5} />
              </div>
            </motion.div>

            <motion.h2
              variants={itemVariants}
              className="np-display text-3xl sm:text-4xl md:text-5xl mt-8"
            >
              Lost in the <em>Fields</em>
            </motion.h2>

            <div aria-hidden="true" className="np-ornament my-5">
              ✦
            </div>

            <motion.p
              variants={itemVariants}
              className="np-lead max-w-md"
            >
              The page you are looking for doesn’t exist or has returned to
              nature
            </motion.p>

            {/* Buttons */}
            <motion.div
              variants={itemVariants}
              className="flex flex-col sm:flex-row gap-3 mt-9"
            >
              {/* Back to Home */}
              <Link href="/" className="np-btn-gold justify-center">
                <Home className="w-4 h-4" />
                Back to Home
              </Link>

              {/* Go Back */}
              <button
                onClick={() => window.history.back()}
                className="np-btn-outline justify-center cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Go Back
              </button>
            </motion.div>

            {/* Footer text */}
            <p className="absolute bottom-6 inset-x-0 px-4 flex items-center justify-center gap-2 text-[10px] md:text-[11px] font-semibold uppercase tracking-[0.14em] md:tracking-[0.22em] text-[#e9e1cc]/45">
              <Leaf className="w-3.5 h-3.5 shrink-0 text-[#e2c47a]/70 animate-spin-slow" />
              NavPrana Organics Ghee • Pure & Natural
              <Leaf className="w-3.5 h-3.5 shrink-0 text-[#e2c47a]/70 animate-spin-slow" />
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
