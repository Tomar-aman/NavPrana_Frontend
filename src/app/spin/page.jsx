"use client";

import { useEffect, useRef, useState } from "react";
import PrivateRoute from "../../../components/PrivateRoute";
import { useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import { Gift, Tag, RefreshCw, Trophy, Lock, Copy, Check } from "lucide-react";
import { toast } from "sonner";
import PageHero from "../../../components/premium/PageHero";

const WHEEL_SECTORS = [
  { id: "free_500ml", label: "Free Ghee 500ml", color: "#b8913a", textColor: "#12201a" }, // Gold
  { id: "try_again", label: "Better Luck", color: "#faf6ee", textColor: "#6b5a35" },     // Cream
  { id: "free_shipping", label: "Free Shipping", color: "#1b3324", textColor: "#f3e6c2" }, // Forest
  { id: "discount_50", label: "₹50 OFF", color: "#8a6820", textColor: "#fffdf8" },        // Deep gold
  { id: "discount_10", label: "10% OFF", color: "#2d6e2d", textColor: "#fffdf8" },        // Green
  { id: "try_again", label: "Try Again", color: "#f2eadb", textColor: "#6b5a35" },        // Cream deep
  { id: "discount_100", label: "₹100 OFF", color: "#12201a", textColor: "#f0d790" },       // Dark forest
  { id: "try_again", label: "Better Luck", color: "#faf6ee", textColor: "#6b5a35" },      // Cream
];

export default function SpinPage() {
  const router = useRouter();
  const { user } = useSelector((state) => state.auth);
  
  const [canSpin, setCanSpin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [spinning, setSpinning] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [prizeModal, setPrizeModal] = useState(null);
  
  const canvasRef = useRef(null);
  const currentAngleRef = useRef(0);
  const animationFrameRef = useRef(null);

  // 1. Fetch Eligibility
  const checkEligibility = async () => {
    try {
      const API = (await import("@/services/api")).default;
      const res = await API.get("api/v1/coupon/spin-check/");
      setCanSpin(res.data.can_spin);
      setStatusMessage(res.data.message);
    } catch (err) {
      console.error(err);
      toast.error("Failed to check spin eligibility");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkEligibility();
  }, []);

  // 3. Draw the Canvas Wheel
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const size = canvas.width;
    const radius = size / 2;
    const arc = (2 * Math.PI) / WHEEL_SECTORS.length;

    const drawWheel = (angle) => {
      ctx.clearRect(0, 0, size, size);
      
      // Save canvas state
      ctx.save();
      ctx.translate(radius, radius);
      ctx.rotate(angle);

      WHEEL_SECTORS.forEach((sector, i) => {
        const sectorAngle = i * arc;
        
        // Draw Pie slice
        ctx.beginPath();
        ctx.fillStyle = sector.color;
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, radius - 10, sectorAngle, sectorAngle + arc);
        ctx.lineTo(0, 0);
        ctx.fill();
        
        // Slice border line
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.stroke();

        // Draw Text inside sector
        ctx.save();
        ctx.fillStyle = sector.textColor;
        ctx.translate(0, 0);
        ctx.rotate(sectorAngle + arc / 2);
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        ctx.font = "bold 13px Inter, sans-serif";
        ctx.fillText(sector.label, radius - 30, 0);
        ctx.restore();
      });

      ctx.restore();

      // Outer golden border rim
      ctx.beginPath();
      ctx.arc(radius, radius, radius - 5, 0, 2 * Math.PI);
      ctx.strokeStyle = "#b8913a"; // brand gold
      ctx.lineWidth = 10;
      ctx.stroke();

      // Center Pin Cap (Wheel hub)
      ctx.beginPath();
      ctx.arc(radius, radius, 18, 0, 2 * Math.PI);
      ctx.fillStyle = "#fffdf8";
      ctx.shadowColor = "rgba(0,0,0,0.2)";
      ctx.shadowBlur = 10;
      ctx.fill();
      
      ctx.beginPath();
      ctx.arc(radius, radius, 10, 0, 2 * Math.PI);
      ctx.fillStyle = "#b8913a";
      ctx.fill();
    };

    drawWheel(currentAngleRef.current);
    
    // Save drawing callback to ref so we can rotate smoothly
    canvas.drawWheel = drawWheel;
  }, [loading]);

  // 4. Spin Action Trigger
  const handleSpin = async () => {
    if (spinning || !canSpin) return;
    setSpinning(true);

    try {
      const API = (await import("@/services/api")).default;
      const res = await API.post("api/v1/coupon/spin/");
      const { prize_id, prize_name, coupon_code } = res.data;

      // Find the index of the won sector (excluding "try_again" mismatches)
      // NOTE: "free_500ml" is drawn on the wheel but is never returned by the API
      // (weight 0 server-side), so the pointer never stops on it.
      let matchingSectorIndices = WHEEL_SECTORS.map((s, idx) => s.id === prize_id ? idx : -1).filter(idx => idx !== -1);
      // Fall back to a "try_again" segment if the API sends a prize we do not draw,
      // otherwise the target angle becomes NaN and the wheel stops rendering.
      if (matchingSectorIndices.length === 0) {
        matchingSectorIndices = WHEEL_SECTORS.map((s, idx) => s.id === "try_again" ? idx : -1).filter(idx => idx !== -1);
      }
      // Pick a random matching segment index if multiple exist (like try_again)
      const targetIndex = matchingSectorIndices[Math.floor(Math.random() * matchingSectorIndices.length)];

      // Standardize degrees: 360 / 8 = 45 degrees per sector
      const sectorArcDegrees = 360 / WHEEL_SECTORS.length;
      
      // Calculate target angle to line up the sector with top pointer (which is at -90 degrees or 270 degrees in canvas terms)
      // Top pointer is 270 degrees. Landing sector should end up there.
      const targetSectorCenterDegrees = (targetIndex * sectorArcDegrees) + (sectorArcDegrees / 2);
      const alignedLandingDegrees = 270 - targetSectorCenterDegrees;
      
      // Spin at least 6 full circles + aligned offset
      const startRotationDegrees = (currentAngleRef.current * 180) / Math.PI;
      const targetRotationDegrees = startRotationDegrees + (360 * 6) + ((alignedLandingDegrees - (startRotationDegrees % 360) + 360) % 360);
      
      const startRotationRadians = currentAngleRef.current;
      const targetRotationRadians = (targetRotationDegrees * Math.PI) / 180;
      
      const duration = 4500; // 4.5 seconds
      const startTime = performance.now();

      const animateWheel = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Premium Ease Out Cubic function
        const easeOutFactor = 1 - Math.pow(1 - progress, 3);
        
        const currentAngle = startRotationRadians + (targetRotationRadians - startRotationRadians) * easeOutFactor;
        currentAngleRef.current = currentAngle;
        
        if (canvasRef.current && canvasRef.current.drawWheel) {
          canvasRef.current.drawWheel(currentAngle);
        }

        if (progress < 1) {
          animationFrameRef.current = requestAnimationFrame(animateWheel);
        } else {
          // Finished spinning!
          setSpinning(false);
          setCanSpin(false);
          
          if (coupon_code) {
            setPrizeModal({ name: prize_name, code: coupon_code });
            toast.success(`🎉 You won: ${prize_name}!`);
          } else {
            toast.info("😢 Better luck next time!");
            setStatusMessage("No luck this time! Check back tomorrow.");
          }
          
          checkEligibility();
        }
      };

      animationFrameRef.current = requestAnimationFrame(animateWheel);

    } catch (err) {
      console.error(err);
      toast.error(err?.response?.data?.error || "Failed to spin the wheel");
      setSpinning(false);
    }
  };



  return (
    <PrivateRoute>
      <main className="np-page">
        <PageHero
          tone="dark"
          title={
            <>
              Lucky Spin <em>Wheel</em>
            </>
          }
          lead="Try your luck once a day to win a premium 500ml Bilona Ghee or other exclusive checkout coupons!"
        />

        <section className="np-surface px-4 sm:px-6 py-12 md:py-20">
        <div className="max-w-5xl mx-auto space-y-8">

          <div className="np-card grid md:grid-cols-5 gap-8 md:gap-10 items-center p-5 sm:p-6 md:p-10">

            {/* Left: Instructions / Status Info */}
            <div className="md:col-span-2 space-y-5">
              <div className="np-panel p-5 md:p-6 space-y-4">
                <div className="flex items-center gap-2.5 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-[#8a6820]">
                  <Trophy size={16} strokeWidth={1.7} />
                  Spin & Win Rewards
                </div>
                <ul className="text-[13px] text-[#526050] leading-snug space-y-2.5">
                  <li className="flex items-center gap-2.5">
                    <span className="w-1.5 h-1.5 rotate-45 bg-[#b8913a] shrink-0" />
                    <span><b className="font-semibold text-[#1b261b]">Jackpot:</b> Free Buffalo Bilona Ghee 500ml</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="w-1.5 h-1.5 rotate-45 bg-[#b8913a] shrink-0" />
                    10% Off Your Entire Cart Order
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="w-1.5 h-1.5 rotate-45 bg-[#b8913a] shrink-0" />
                    ₹100 and ₹50 Instant Cash Off
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="w-1.5 h-1.5 rotate-45 bg-[#b8913a] shrink-0" />
                    Waived delivery charges via Free Shipping
                  </li>
                </ul>
              </div>

              <div className="rounded-[1.25rem] border border-[#b8913a]/20 bg-[#fffdf8] p-5 space-y-3">
                <div className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-[#8a7a55]">Your Spin Status</div>
                {loading ? (
                  <div className="h-6 bg-[#efe5cf] rounded-full animate-pulse w-32" />
                ) : (
                  <div className="flex items-center gap-2">
                    {canSpin ? (
                      <span className="h-2 w-2 rounded-full bg-[#2d6e2d] animate-ping" />
                    ) : (
                      <Lock size={14} className="text-[#8a6820]" />
                    )}
                    <span className={`text-sm font-semibold ${canSpin ? "text-[#1b4d23]" : "text-[#8a6820]"}`}>
                      {canSpin ? "Ready to Spin!" : "Locked / Already Spun"}
                    </span>
                  </div>
                )}
                <p className="text-xs text-[#5f6b5c] leading-relaxed">{statusMessage}</p>
              </div>

              {canSpin ? (
                <button
                  onClick={handleSpin}
                  disabled={spinning}
                  className="np-btn-gold np-btn-block cursor-pointer"
                >
                  <RefreshCw size={16} className={spinning ? "animate-spin" : ""} />
                  {spinning ? "Spinning..." : "Spin the Wheel!"}
                </button>
              ) : (
                <button
                  disabled
                  className="np-btn-outline np-btn-block px-4"
                >
                  Already Spun Today
                </button>
              )}
            </div>

            {/* Right: The Interactive Canvas Wheel */}
            <div className="md:col-span-3 flex flex-col items-center justify-center relative py-6">

              {/* soft gold glow behind the wheel */}
              <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] aspect-square rounded-full bg-[#e2c47a]/25 blur-3xl" />

              {/* Wheel Pointer arrow indicator at top */}
              <div className="absolute top-1 z-20 flex flex-col items-center">
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#f0d790] via-[#c9a148] to-[#8a6820] border-2 border-[#fffdf8] shadow flex items-center justify-center text-[10px] text-[#12201a]">✦</div>
                <div className="w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-t-[18px] border-t-[#b8913a] -mt-1 drop-shadow" />
              </div>

              {/* Wheel Container circle */}
              <div className="relative rounded-full p-2 border-8 border-[#1b3324] bg-[#12201a] ring-1 ring-[#e2c47a]/45 shadow-[0_40px_80px_-30px_rgba(18,32,26,0.75)]">
                <canvas
                  ref={canvasRef}
                  width={340}
                  height={340}
                  className="rounded-full max-w-full aspect-square"
                />
              </div>
            </div>
          </div>

          {/* Winning modal popup */}
          {prizeModal && (
            <div className="fixed inset-0 bg-[#12201a]/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="np-modal relative overflow-hidden p-6 md:p-8 max-w-md w-full space-y-6 text-center">
                {/* gold top accent */}
                <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#8a6820] via-[#e2c47a] to-[#8a6820]" />
                <div className="np-medallion w-16 h-16 mx-auto">
                  <Gift size={26} strokeWidth={1.5} />
                </div>
                <div className="space-y-3">
                  <h2 className="np-display text-3xl">Congratulations!</h2>
                  <p className="text-sm text-[#5f6b5c] leading-relaxed">
                    You have successfully spun the wheel and won a premium prize:
                  </p>
                  <div className="text-base font-semibold text-[#1b4d23] bg-[#f3e6c2]/50 px-5 py-2 rounded-full border border-[#b8913a]/30 inline-block mt-1">
                    {prizeModal.name}
                  </div>
                </div>

                <div className="np-panel p-4 space-y-2.5">
                  <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8a7a55]">Your Coupon Code</div>
                  <div className="flex items-center justify-between gap-3 bg-[#fffdf8] border border-dashed border-[#b8913a]/60 rounded-xl pl-4 pr-1.5 py-1.5 font-semibold uppercase tracking-[0.16em] tabular-nums text-[#1b261b] text-sm">
                    <span className="break-all text-left">{prizeModal.code}</span>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(prizeModal.code);
                        toast.success("Coupon code copied!");
                      }}
                      className="w-10 h-10 shrink-0 flex items-center justify-center rounded-full ring-1 ring-[#b8913a]/30 text-[#8a6820] hover:bg-[#f3e6c2]/60 transition cursor-pointer"
                      title="Copy code"
                    >
                      <Copy size={14} />
                    </button>
                  </div>
                  <p className="text-[11px] text-[#8a7a55] leading-relaxed mt-1">
                    This coupon is unique to you and will expire in 7 days. Apply it on checkout.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={() => {
                      setPrizeModal(null);
                      router.push("/profile");
                    }}
                    className="flex-1 np-btn-outline np-btn-sm justify-center px-4 cursor-pointer"
                  >
                    View My Coupons
                  </button>
                  <button
                    onClick={() => {
                      setPrizeModal(null);
                      router.push("/products");
                    }}
                    className="flex-1 np-btn-primary np-btn-sm justify-center px-4 cursor-pointer"
                  >
                    Shop Now & Redeem
                  </button>
                </div>
              </div>
            </div>
          )}



        </div>
        </section>
      </main>
    </PrivateRoute>
  );
}
