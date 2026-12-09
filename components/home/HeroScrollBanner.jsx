"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import "./hero-scroll-banner.css";

// Scroll-scrubbed hero: 267 pre-rendered frames of the jar opening, drawn to a
// canvas as the visitor scrolls. Replaces the old looping pond video.
const N = 267;
const FRAME = (i) => `/navprana-banner/frames/f${String(i).padStart(3, "0")}.webp`;
const STOP = 0.95; // frames finish here; the last 5% holds on the end card

const sm = (a, b, x) => {
  x = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return x * x * (3 - 2 * x);
};

const COPY = [
  { id: "c0", in: -0.1, out: 0.1, k: "NavPrana · A2 Bilona Cow Ghee", h: ["Scroll", "to open"], p: "Ek jar. Ek dhaar. Sadiyon ka swaad.", first: true },
  { id: "c1", in: 0.1, out: 0.3, k: "01 — Kholo", h: ["Dhakkan", "kholo."], p: "Jaise hi seal khulta hai, bilona ghee ki khushboo poore ghar mein phail jaati hai." },
  { id: "c2", in: 0.36, out: 0.6, k: "02 — Chakho", h: ["Danedar.", "Sunehra."], p: "Haath se mathe makkhan ka ghee. Daane, jo asli bilona ki pehchaan hain.", right: true },
  { id: "c3", in: 0.68, out: 0.92, k: "03 — Khao", h: ["Garam roti.", "Taaza ghee."], p: "Ghar ka swaad, jar se seedha thaali tak." },
];

export default function HeroScrollBanner() {
  const heroRef = useRef(null);
  const cvRef = useRef(null);
  const barRef = useRef(null);
  const glowRef = useRef(null);
  const endRef = useRef(null);
  const cpRefs = useRef([]);
  const stepRefs = useRef([]);

  useEffect(() => {
    const hero = heroRef.current;
    const cv = cvRef.current;
    const ctx = cv.getContext("2d");
    const frames = new Array(N);
    let alive = true;
    let W, H, dpr;
    let cur = 0;
    let target = 0;
    let lastDrawn = -1;
    let raf = 0;

    const load = (i) =>
      new Promise((resolve) => {
        if (frames[i]) return resolve();
        const im = new Image();
        im.decoding = "async";
        im.onload = () => {
          frames[i] = im;
          resolve();
        };
        im.onerror = resolve;
        im.src = FRAME(i);
      });

    const nearest = (i) => {
      i = Math.max(0, Math.min(N - 1, Math.round(i)));
      for (let d = 0; d < N; d++) {
        if (frames[i - d]) return frames[i - d];
        if (frames[i + d]) return frames[i + d];
      }
      return null;
    };

    const draw = (i) => {
      const im = nearest(i);
      if (!im) return;
      const w = cv.width;
      const h = cv.height;
      const ir = im.width / im.height;
      const cr = w / h;
      const s = Math.max(w / im.width, h / im.height);
      if (cr >= ir * 0.82) {
        ctx.drawImage(im, (w - im.width * s) / 2, (h - im.height * s) / 2, im.width * s, im.height * s);
      } else {
        // Portrait phone: blurred fill behind, the picture enlarged in front.
        ctx.save();
        ctx.filter = "blur(28px) brightness(.55)";
        ctx.drawImage(im, (w - im.width * s) / 2, (h - im.height * s) / 2, im.width * s, im.height * s);
        ctx.restore();
        const dw = w * 2.6;
        const dh = dw / ir;
        ctx.drawImage(im, (w - dw) / 2, (h - dh) / 2 + h * 0.1, dw, dh);
      }
    };

    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.clientWidth;
      H = cv.clientHeight;
      cv.width = W * dpr;
      cv.height = H * dpr;
      draw(Math.round(cur));
      lastDrawn = Math.round(cur);
    };

    // First frame immediately, then every 8th (a coarse scrub works at once),
    // then the gaps — four requests at a time.
    (async () => {
      await load(0);
      if (!alive) return;
      draw(0);
      const order = [];
      for (let i = 8; i < N; i += 8) order.push(i);
      for (let i = 1; i < N; i++) if (i % 8) order.push(i);
      let k = 0;
      await Promise.all(
        [0, 1, 2, 3].map(async () => {
          while (alive && k < order.length) await load(order[k++]);
        }),
      );
    })();

    const progress = () => {
      const r = hero.getBoundingClientRect();
      return Math.max(0, Math.min(1, -r.top / (r.height - window.innerHeight)));
    };

    const ui = (p) => {
      COPY.forEach((c, i) => {
        const e = cpRefs.current[i];
        if (!e) return;
        const fi = sm(c.in, c.in + 0.05, p);
        const fo = 1 - sm(c.out - 0.05, c.out, p);
        e.style.opacity = Math.min(fi, fo);
        e.style.transform = `translateY(${(1 - fi) * 30 - (1 - fo) * 18}px)`;
      });
      if (barRef.current) barRef.current.style.transform = `scaleX(${p})`;
      if (endRef.current) {
        endRef.current.style.opacity = sm(0.93, 0.99, p);
        endRef.current.style.pointerEvents = p > 0.97 ? "auto" : "none";
      }
      if (glowRef.current) glowRef.current.style.opacity = sm(0.7, 0.85, p) * 0.8 * (1 - sm(0.93, 0.99, p));
      const s = stepRefs.current;
      if (s[0]) s[0].style.transform = `scaleX(${sm(0.08, 0.34, p)})`;
      if (s[1]) s[1].style.transform = `scaleX(${sm(0.34, 0.66, p)})`;
      if (s[2]) s[2].style.transform = `scaleX(${sm(0.66, 0.93, p)})`;
    };

    const tick = () => {
      const p = progress();
      target = Math.min(1, p / STOP) * (N - 1);
      cur += (target - cur) * 0.15;
      if (Math.abs(target - cur) < 0.01) cur = target;
      const f = Math.round(cur);
      if (f !== lastDrawn) {
        draw(f);
        lastDrawn = f;
      }
      ui(p);
      raf = requestAnimationFrame(tick);
    };

    size();
    window.addEventListener("resize", size);
    raf = requestAnimationFrame(tick);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", size);
    };
  }, []);

  return (
    <section id="home" ref={heroRef} className="hsb" aria-label="NavPrana A2 bilona ghee">
      <div className="hsb-bar" ref={barRef} aria-hidden="true" />
      <div className="hsb-stick">
        <canvas ref={cvRef} className="hsb-cv" role="img" aria-label="NavPrana A2 bilona cow ghee jar opening as you scroll" />
        <div className="hsb-vig" aria-hidden="true" />
        <div className="hsb-glow" ref={glowRef} aria-hidden="true" />

        {COPY.map((c, i) => {
          const H = c.first ? "h1" : "h2";
          return (
            <div
              key={c.id}
              ref={(el) => (cpRefs.current[i] = el)}
              className={`hsb-cp${c.right ? " hsb-right" : ""}`}
            >
              <div className="hsb-k">{c.k}</div>
              <H>
                {c.h[0]}
                <br />
                {c.h[1]}
              </H>
              <p>{c.p}</p>
            </div>
          );
        })}

        <div className="hsb-steps" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <span key={i}>
              <i ref={(el) => (stepRefs.current[i] = el)} />
            </span>
          ))}
        </div>
        <div className="hsb-hint" aria-hidden="true">
          <i />
          Scroll
        </div>

        <div className="hsb-end" ref={endRef}>
          <div className="hsb-k">NavPrana</div>
          <h2>
            Shuddh. Dheere.
            <br />
            Sacha.
          </h2>
          <p>A2 Bilona Cow Ghee · Hand-churned in the Chambal valley</p>
          <Link href="/products" className="np-btn-gold">
            Shop A2 bilona ghee
          </Link>
        </div>
      </div>
    </section>
  );
}
