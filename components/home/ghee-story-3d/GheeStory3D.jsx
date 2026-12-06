"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

/**
 * "Option 2" of the homepage story: a pinned, scroll-driven section. The left
 * column steps through how a jar is made; the right column is a 3D NavPrana
 * jar (three.js) that turns, glows and gathers gold motes as you scroll.
 *
 * Performance notes
 *  - One rAF loop, running only while the section is on screen.
 *  - Scroll is read from a passive listener; layout is measured on resize only.
 *  - three.js and the jar textures are loaded when the section is ~1200px away,
 *    and the label texture is built in idle time.
 *  - The step text follows the scroll position directly (no lag); only the 3D
 *    pose is eased, so it glides instead of jumping.
 *
 * Facts are the same ones published in BilonaProcess and /a2-desi-cow-ghee.
 */
const STEPS = [
  {
    n: "01",
    kicker: "Chambal valley, Morena",
    title: (
      <>
        Milk from <em>open pastures</em>
      </>
    ),
    body: "Indigenous desi cows and native breed buffaloes graze freely along the Chambal river. They are milked twice a day, and the milk reaches our unit in Morena within hours.",
    stat: "2×",
    statLabel: "milked every day",
  },
  {
    n: "02",
    kicker: "The same evening",
    title: (
      <>
        Set into <em>curd overnight</em>
      </>
    ),
    body: "The whole milk — not separated cream — is set into curd with a live starter. Curd from day-old milk never churns the same way, so nothing waits.",
    stat: "Whole",
    statLabel: "milk, never cream",
  },
  {
    n: "03",
    kicker: "At dawn",
    title: (
      <>
        Churned by hand, <em>the bilona way</em>
      </>
    ),
    body: "Next morning the curd is churned with a wooden bilona until the butter separates and rises. It is the one step every industrial process skips.",
    stat: "~30 L",
    statLabel: "milk for every litre of ghee",
  },
  {
    n: "04",
    kicker: "Over a low flame",
    title: (
      <>
        Simmered slowly to <em>danedar gold</em>
      </>
    ),
    body: "Only that butter goes into the pan, over a low flame, until the water cooks off and the milk solids settle golden at the bottom.",
    stat: "4×",
    statLabel: "the time of centrifuge ghee",
  },
  {
    n: "05",
    kicker: "Lab tested, filled into glass",
    title: (
      <>
        One ingredient. <em>Nothing else.</em>
      </>
    ),
    body: "Each batch is filtered, lab tested and filled into glass — no palm oil, no vanaspati, no colour, no preservative. FSSAI certified.",
    stat: "1",
    statLabel: "ingredient, and nothing else",
    cta: true,
  },
];

const VARIANTS = [
  ["cow", "A2 Cow"],
  ["buffalo", "A2 Buffalo"],
];

export default function GheeStory3D() {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const railFillRef = useRef(null);
  const barFillRef = useRef(null);
  const bottomBarRef = useRef(null);
  const sceneRef = useRef(null);
  const clockRef = useRef(0);
  const [step, setStep] = useState(0);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [variant, setVariant] = useState("cow");

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const N = STEPS.length;
    let disposed = false;
    let scene = null;
    let raf = 0;
    let visible = false;
    let top = 0;
    let range = 1;
    let scrollY = window.scrollY;
    let target = 0;
    let cur = 0;
    let last = performance.now();
    let curStep = 0;

    const measure = () => {
      top = section.getBoundingClientRect().top + window.scrollY;
      range = Math.max(1, section.offsetHeight - window.innerHeight);
    };
    const sizeCanvas = () => {
      if (!scene) return;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w && h) scene.resize(w, h, Math.min(window.devicePixelRatio || 1, 1.75));
    };

    const onScroll = () => {
      scrollY = window.scrollY;
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    const ro = new ResizeObserver(() => {
      measure();
      sizeCanvas();
    });
    ro.observe(section);
    ro.observe(canvas);
    measure();

    const frame = (now) => {
      raf = 0;
      if (disposed || !visible) return;
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      clockRef.current = now / 1000;

      target = Math.min(1, Math.max(0, (scrollY - top) / range));
      cur = reduced ? target : cur + (target - cur) * (1 - Math.exp(-dt * 11));
      if (Math.abs(target - cur) < 1e-4) cur = target;

      const f = cur.toFixed(4);
      if (railFillRef.current) railFillRef.current.style.transform = `scaleY(${f})`;
      if (barFillRef.current) barFillRef.current.style.transform = `scaleX(${f})`;
      if (bottomBarRef.current) bottomBarRef.current.style.transform = `scaleX(${f})`;

      // Text follows the scroll position itself, so it never trails behind.
      const s = Math.min(N - 1, Math.floor(target * N));
      if (s !== curStep) {
        curStep = s;
        setStep(s);
      }

      if (scene) {
        scene.update(cur, now / 1000);
        scene.render();
      }
    };
    const start = () => {
      if (!raf && visible && !disposed) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible) {
          measure();
          start();
        }
      },
      { rootMargin: "120px" },
    );
    io.observe(section);

    // Load three.js and build the jar before the section arrives.
    let initStarted = false;
    const preIO = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || initStarted) return;
        initStarted = true;
        preIO.disconnect();
        (async () => {
          try {
            const font = getComputedStyle(section).getPropertyValue("--font-inter").trim();
            try {
              await document.fonts.load(`600 40px ${font || "Inter"}`);
            } catch {
              /* label falls back to the system font */
            }
            const { createGheeScene } = await import("./scene");
            if (disposed) return;
            const s = await createGheeScene(canvas, {
              reduced,
              fontFamily: `${font || '"Inter"'}, system-ui, sans-serif`,
            });
            if (disposed) {
              s.dispose();
              return;
            }
            scene = s;
            sceneRef.current = s;
            sizeCanvas();
            scene.update(0, performance.now() / 1000);
            scene.render();
            setReady(true);
          } catch (err) {
            console.error("Ghee story 3D failed to start:", err);
            if (!disposed) setFailed(true);
          }
        })();
      },
      { rootMargin: "1200px" },
    );
    preIO.observe(section);

    return () => {
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      ro.disconnect();
      io.disconnect();
      preIO.disconnect();
      scene?.dispose();
      sceneRef.current = null;
    };
  }, []);

  const chooseVariant = (v) => {
    setVariant(v);
    sceneRef.current?.setVariant(v, () => clockRef.current);
  };

  const goTo = (i) => {
    const s = sectionRef.current;
    if (!s) return;
    const top = s.getBoundingClientRect().top + window.scrollY;
    const range = s.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + ((i + 0.5) / STEPS.length) * range, behavior: "smooth" });
  };

  return (
    <section
      ref={sectionRef}
      id="ghee-story"
      aria-labelledby="ghee-story-heading"
      className="relative"
      style={{ height: `${100 + STEPS.length * 46}vh` }}
    >
      <div className="np-surface-dark np-on-dark np-grain sticky top-0 h-[100svh] overflow-hidden">
        {/* ambient light */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 right-[-10%] w-[900px] h-[700px] rounded-full bg-[#e2c47a]/[0.07] blur-3xl"
        />
        <div aria-hidden="true" className="np-rule absolute inset-x-0 top-0" />

        <div className="relative h-full container mx-auto max-w-7xl px-5 sm:px-8 pt-[72px] lg:pt-20 pb-5 lg:pb-8 flex flex-col lg:grid lg:grid-cols-[1fr_1.1fr] lg:gap-10">
          {/* ---------- 3D stage ---------- */}
          <div className="relative order-1 lg:order-2 h-[38svh] lg:h-full shrink-0">
            {/* oversized outline numeral behind the jar */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 select-none"
            >
              {STEPS.map((st, i) => (
                <span
                  key={st.n}
                  className={`absolute right-0 bottom-[4%] font-bold leading-none tracking-[-0.06em] text-[7rem] sm:text-[9rem] lg:text-[13rem] transition-all duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    i === step ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
                  }`}
                  style={{ color: "transparent", WebkitTextStroke: "1px rgba(226,196,122,0.28)" }}
                >
                  {st.n}
                </span>
              ))}
            </div>

            {/* gold glow behind the jar */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[70%] aspect-square rounded-full bg-[radial-gradient(closest-side,rgba(226,196,122,0.22),rgba(226,196,122,0.06)_55%,transparent)]"
            />

            <div
              role="img"
              aria-label={`A NavPrana A2 ${variant === "cow" ? "desi cow" : "buffalo"} ghee jar, turning as you scroll`}
              className="absolute inset-0"
            >
              <canvas
                ref={canvasRef}
                className={`absolute inset-0 w-full h-full transition-opacity duration-1000 ${
                  ready ? "opacity-100" : "opacity-0"
                }`}
              />
            </div>

            {/* loading / fallback */}
            {!ready && !failed && (
              <div aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
                <span className="w-16 h-16 rounded-full border border-[#e2c47a]/20 border-t-[#e2c47a] animate-spin" />
              </div>
            )}
            {failed && (
              <div className="absolute inset-0 flex items-center justify-center p-6">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/navprana-showcase/jar-photo.jpg"
                  alt="NavPrana A2 bilona ghee jar"
                  className="max-h-full w-auto rounded-[1.5rem] ring-1 ring-[#e2c47a]/25"
                />
              </div>
            )}

            {/* cow / buffalo switch */}
            {ready && (
              <div
                role="group"
                aria-label="Show cow or buffalo ghee"
                className="absolute -bottom-1 lg:bottom-6 left-1/2 -translate-x-1/2 z-10 flex p-1 rounded-full ring-1 ring-[#e2c47a]/25 bg-[#12201a]/60 backdrop-blur-md"
              >
                {VARIANTS.map(([v, label]) => (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={variant === v}
                    onClick={() => chooseVariant(v)}
                    className={`whitespace-nowrap px-3.5 sm:px-5 py-1.5 sm:py-2 rounded-full text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.16em] sm:tracking-[0.18em] transition-all duration-300 cursor-pointer ${
                      variant === v
                        ? "bg-gradient-to-br from-[#f0d790] via-[#c9a148] to-[#a7822f] text-[#12201a] shadow-[0_8px_20px_-10px_rgba(226,196,122,0.8)]"
                        : "text-[#e9e1cc]/70 hover:text-[#f0d790]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ---------- story text ---------- */}
          <div className="relative order-2 lg:order-1 flex-1 min-h-0 flex flex-col justify-center pt-4 lg:pt-0">
            <div className="np-eyebrow np-eyebrow--left mb-3 lg:mb-4">From pasture to jar</div>
            <h2
              id="ghee-story-heading"
              className="np-display sr-only lg:not-sr-only text-2xl xl:text-3xl lg:mb-10 opacity-90"
            >
              Five steps. <em>One ingredient.</em>
            </h2>

            {/* mobile progress */}
            <div className="lg:hidden flex items-center gap-3 mb-4" aria-hidden="true">
              <span className="text-[10px] font-semibold tracking-[0.2em] text-[#e2c47a] tabular-nums">
                {STEPS[step].n} / {String(STEPS.length).padStart(2, "0")}
              </span>
              <span className="relative flex-1 h-px bg-[#e2c47a]/20 overflow-hidden">
                <span
                  ref={barFillRef}
                  className="absolute inset-0 origin-left bg-gradient-to-r from-[#b8913a] to-[#f0d790]"
                  style={{ transform: "scaleX(0)" }}
                />
              </span>
            </div>

            <div className="flex gap-6 lg:gap-9 flex-1 lg:flex-none min-h-0">
              {/* desktop rail */}
              <nav aria-label="Story steps" className="hidden lg:flex relative flex-col justify-between py-1">
                <span aria-hidden="true" className="absolute left-1/2 -translate-x-1/2 top-2 bottom-2 w-px bg-[#e2c47a]/15" />
                <span
                  ref={railFillRef}
                  aria-hidden="true"
                  className="absolute left-1/2 -translate-x-1/2 top-2 bottom-2 w-px origin-top bg-gradient-to-b from-[#f0d790] to-[#b8913a]"
                  style={{ transform: "scaleY(0)" }}
                />
                {STEPS.map((st, i) => (
                  <button
                    key={st.n}
                    type="button"
                    onClick={() => goTo(i)}
                    aria-label={`Step ${i + 1}: ${st.kicker}`}
                    aria-current={i === step ? "step" : undefined}
                    className="relative z-10 w-10 h-10 -mx-[15px] flex items-center justify-center cursor-pointer group/dot"
                  >
                    <span
                      className={`block rounded-full transition-all duration-500 ${
                        i === step
                          ? "w-3 h-3 bg-[#f0d790] shadow-[0_0_0_5px_rgba(226,196,122,0.15),0_0_18px_rgba(240,215,144,0.8)]"
                          : i < step
                            ? "w-2 h-2 bg-[#c9a148]"
                            : "w-2 h-2 bg-[#12201a] ring-1 ring-[#e2c47a]/40 group-hover/dot:ring-[#e2c47a]"
                      }`}
                    />
                  </button>
                ))}
              </nav>

              {/* panels */}
              <div className="relative flex-1 min-h-[290px] lg:min-h-[430px]">
                {STEPS.map((st, i) => {
                  const active = i === step;
                  return (
                    <article
                      key={st.n}
                      inert={!active}
                      className={`absolute inset-0 flex flex-col justify-start lg:justify-center transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        active
                          ? "opacity-100 translate-y-0"
                          : i < step
                            ? "opacity-0 -translate-y-4"
                            : "opacity-0 translate-y-4"
                      }`}
                    >
                      <div className="flex items-baseline gap-4 mb-3 lg:mb-5">
                        <span className="np-numeral text-4xl lg:text-6xl tabular-nums">{st.n}</span>
                        <span className="text-[10px] lg:text-[11px] font-semibold uppercase tracking-[0.24em] text-[#e2c47a]/85">
                          {st.kicker}
                        </span>
                      </div>
                      <h3 className="np-display text-[1.65rem] leading-[1.12] sm:text-4xl lg:text-5xl mb-3 lg:mb-5">
                        {st.title}
                      </h3>
                      <p className="np-lead text-[15px] leading-relaxed lg:text-[1.08rem] lg:leading-[1.75] max-w-lg">{st.body}</p>

                      <div className="mt-4 lg:mt-8 flex items-center gap-4">
                        <span className="np-numeral text-2xl lg:text-4xl tabular-nums">{st.stat}</span>
                        <span className="h-8 w-px bg-[#e2c47a]/25" aria-hidden="true" />
                        <span className="text-[10px] lg:text-[11px] font-semibold uppercase tracking-[0.2em] text-[#e9e1cc]/65 max-w-[12rem]">
                          {st.statLabel}
                        </span>
                      </div>

                      {st.cta && (
                        <div className="mt-4 lg:mt-9 flex flex-wrap items-center gap-x-4 gap-y-2">
                          <Link href="/products" className="np-btn-gold np-btn-sm lg:px-8 lg:py-4">
                            Shop A2 ghee
                            <ArrowRight size={14} />
                          </Link>
                          <Link href="/bilona-ghee" className="np-link inline-flex">
                            What makes it bilona
                            <ArrowRight size={12} />
                          </Link>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>

            {step === 0 && (
              <p
                aria-hidden="true"
                className="hidden lg:flex items-center gap-3 mt-8 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#e9e1cc]/45"
              >
                <span className="w-8 h-px bg-current" />
                Scroll to follow the jar
              </p>
            )}
          </div>
        </div>

        {/* Bottom reference-style hairline scroll progress bar */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden lg:block absolute inset-x-0 bottom-5 px-8"
        >
          <div className="container mx-auto max-w-7xl h-px bg-[#e2c47a]/15 overflow-hidden">
            <div
              ref={bottomBarRef}
              className="h-full w-full origin-left bg-gradient-to-r from-[#b8913a] via-[#e2c47a] to-[#f0d790]"
              style={{ transform: "scaleX(0)" }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
