"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useDispatch } from "react-redux";
import { toast } from "sonner";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { addToCart, getCart } from "@/redux/features/cartSlice";
import { trackAddToCart } from "@/lib/meta-pixel";
import { generateSlug } from "@/utils/slug";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import "./showcase.css";
import { buildGheeTextureFromPhoto, buildJarTexture, durOf, NP_LID_Y, CALLOUTS, CALLOUTS_M, CHUNK_POS, clamp, createTiles, DissolveCanvas, drawStoryFrame, easeInOutCubic, easeOutBack, easeOutCubic, easeOutQuart, lerp, lerpPose, lerpThrough, makeOrbitSprites, makeStoryBackground, mixHex, mkCanvas, SCALES, seg, SLOTS, SLOTS_M, SPLIT, stageColor, TAU, } from "./engine";
const GHEE_PROFILE = [
    [0, -0.484],
    [0.255, -0.484],
    [0.279, -0.476],
    [0.286, -0.455],
    [0.286, 0.3],
    [0.278, 0.322],
    [0.27, 0.33],
    [0, 0.33],
];
const ASSET = "/navprana-showcase";
const COW = {
    name: "Desi Cow A2 Bilona Ghee",
    nameHi: "देसी गाय A2 बिलोना घी",
    desc: "From grass-fed A2 desi cow milk, hand-churned the bilona way and slow-simmered.",
    descHi: "घास चरने वाली देसी गाय के A2 दूध से, बिलोना विधि से मथा और धीमी आंच पर पकाया।",
    glow: "#E8A838",
    ink: "#F5C469",
};
const BUFFALO = {
    name: "Buffalo A2 Bilona Ghee",
    nameHi: "भैंस A2 बिलोना घी",
    desc: "From A2 buffalo milk, bilona-churned into a rich, creamy, danedar ghee.",
    descHi: "भैंस के A2 दूध से बिलोना विधि द्वारा बना गाढ़ा, मलाईदार, दानेदार घी।",
    glow: "#EDE3CC",
    ink: "#F6EFE0",
};
const FALLBACK_PRODUCTS = [
    { id: null, name: "Desi Cow A2 Bilona Ghee (500 ml)", size: "500ml" },
    { id: null, name: "Desi Cow A2 Bilona Ghee (1 Ltr)", size: "1L" },
    { id: null, name: "Buffalo A2 Bilona Ghee (500 ml)", size: "500ml" },
    { id: null, name: "Buffalo A2 Bilona Ghee (1 Ltr)", size: "1L" },
];
function buildItems(products) {
    const fromApi = Array.isArray(products) && products.length > 0;
    const list = (fromApi ? products : FALLBACK_PRODUCTS);
    const items = list
        .filter((p) => typeof p?.name === "string" && /ghee/i.test(p.name))
        .map((p) => {
        const nm = p.name;
        const buffalo = /buffalo/i.test(nm);
        const sz = String(p.size || nm);
        const oneLitre = /1\s*l/i.test(sz) || /1\s*ltr/i.test(nm);
        const base = buffalo ? BUFFALO : COW;
        const price = fromApi && p.price != null ? Math.round(Number(p.price)) : null;
        const mrp = fromApi && p.max_price != null ? Math.round(Number(p.max_price)) : null;
        return {
            id: fromApi ? p.id : null,
            name: base.name,
            nameHi: base.nameHi,
            desc: base.desc,
            descHi: base.descHi,
            size: oneLitre ? "1 Ltr" : "500 ml",
            price,
            mrp,
            href: fromApi ? `/products/${generateSlug(nm)}` : "/products",
            buffalo,
            oneLitre,
            glow: base.glow,
            ink: base.ink,
            product: fromApi ? p : null,
        };
    })
        .sort((a, b) => Number(a.buffalo) - Number(b.buffalo) || Number(a.oneLitre) - Number(b.oneLitre));
    return items.slice(0, 6);
}
const CALLOUTS_HI = [
    "100% A2 देसी गाय का दूध",
    "बिना किसी मिलावट के",
    "पारंपरिक बिलोना मंथन",
    "शुद्ध सुनहरे दानेदार कण",
    "चंबल घाटी से सीधे",
];
// Every state plays inside the first STATES_END of the section's scroll; the
// rest is a dwell so the final story stays pinned before the next section.
const STATES_END = 0.8;
// Scroll (in state-space p) where the carousel starts and where the story starts
const CAR_P0 = 0.44;
const CAR_P1 = 0.85;
/** States: 0 hero · 1 jar · 2 orbit · 3…(2+n) carousel · 3+n story. */
function mapScrollToTargets(raw, n) {
    const p = clamp(raw / STATES_END, 0, 1);
    if (p <= 0.24) {
        return { heroTarget: seg(p, 0, 0.24), Tt: 0 };
    }
    if (p <= 0.34)
        return { heroTarget: 1, Tt: 1 };
    if (p <= CAR_P0)
        return { heroTarget: 1, Tt: 2 };
    if (p <= CAR_P1) {
        const k = Math.min(n - 1, Math.floor(((p - CAR_P0) / (CAR_P1 - CAR_P0)) * n));
        return { heroTarget: 1, Tt: 3 + k };
    }
    return { heroTarget: 1, Tt: 3 + n };
}
export default function NavpranaScrollShowcase({ products, }) {
    const items = useMemo(() => buildItems(products), [products]);
    const N = items.length;
    const LAST = 2 + N; // last carousel state
    const STORY = LAST + 1;
    const carouselMid = (k) => CAR_P0 + ((k + 0.5) / N) * (CAR_P1 - CAR_P0);
    const dispatch = useDispatch();
    const [adding, setAdding] = useState(false);
    const outerRef = useRef(null);
    const stageRef = useRef(null);
    const bgRef = useRef(null);
    const heroImgRef = useRef(null);
    const heroCvRef = useRef(null);
    const storyRef = useRef(null);
    const storyCvRef = useRef(null);
    const storyVidRef = useRef(null);
    const dissARef = useRef(null);
    const glowRef = useRef(null);
    const orbitBackRef = useRef(null);
    const ringRef = useRef(null);
    const glCvRef = useRef(null);
    const orbitRef = useRef(null);
    const orbTitleRef = useRef(null);
    const oTRef = useRef(null);
    const oSRef = useRef(null);
    const chunksRef = useRef(null);
    const dissBRef = useRef(null);
    const carRef = useRef(null);
    const carTopRef = useRef(null);
    const cTRef = useRef(null);
    const cSRef = useRef(null);
    const carBotRef = useRef(null);
    const cNameRef = useRef(null);
    const cDescRef = useRef(null);
    const cMetaRef = useRef(null);
    const ctrlRef = useRef(null);
    const storyUIRef = useRef(null);
    const sTitleRef = useRef(null);
    const sSubRef = useRef(null);
    const sParaRef = useRef(null);
    const sRuleRef = useRef(null);
    const stat0Ref = useRef(null);
    const stat1Ref = useRef(null);
    const stat2Ref = useRef(null);
    const sBtnWrapRef = useRef(null);
    const navRef = useRef(null);
    const hintRef = useRef(null);
    const [lang, setLang] = useState("en");
    const langRef = useRef("en");
    useEffect(() => {
        langRef.current = lang;
    }, [lang]);
    const [activeFlavorIdx, setActiveFlavorIdx] = useState(0);
    const activeFlavorRef = useRef(0);
    const scrollToFraction = (fraction) => {
        const outer = outerRef.current;
        if (!outer)
            return;
        const stage = stageRef.current;
        const stageH = stage?.offsetHeight || window.innerHeight || 900;
        const stickyTop = stage ? parseFloat(getComputedStyle(stage).top) || 0 : 0;
        const maxScroll = Math.max(1, outer.offsetHeight - stageH);
        const outerTopDoc = window.scrollY + outer.getBoundingClientRect().top - stickyTop;
        window.scrollTo({
            top: outerTopDoc + clamp(fraction, 0, 1) * STATES_END * maxScroll,
            behavior: "smooth",
        });
    };
    const handleStepCarousel = (dir) => {
        const nextIdx = clamp(activeFlavorRef.current + dir, 0, N - 1);
        scrollToFraction(carouselMid(nextIdx));
    };
    // Same flow as the homepage product grid: works for guests too (local cart).
    const handleAddToCart = () => {
        const it = items[activeFlavorRef.current];
        if (!it || it.id == null || adding)
            return;
        setAdding(true);
        dispatch(addToCart({ product: it.id, quantity: 1, productDetail: it.product }))
            .unwrap()
            .then(() => {
            toast.success("Product added to cart");
            dispatch(getCart());
            trackAddToCart(it.product, 1);
        })
            .catch((err) => {
            toast.error(typeof err === "string" ? err : "Something went wrong. Please try again.");
        })
            .finally(() => setAdding(false));
    };
    useEffect(() => {
        const outer = outerRef.current;
        const stage = stageRef.current;
        const bg = bgRef.current;
        const heroImg = heroImgRef.current;
        const heroCv = heroCvRef.current;
        const storyEl = storyRef.current;
        const storyCv = storyCvRef.current;
        const storyVid = storyVidRef.current;
        const dissACv = dissARef.current;
        const glow = glowRef.current;
        const orbitBack = orbitBackRef.current;
        const ring = ringRef.current;
        const glCv = glCvRef.current;
        const orbitEl = orbitRef.current;
        const orbTitle = orbTitleRef.current;
        const oT = oTRef.current;
        const oS = oSRef.current;
        const chunksEl = chunksRef.current;
        const dissBCv = dissBRef.current;
        const carEl = carRef.current;
        const carTop = carTopRef.current;
        const cT = cTRef.current;
        const cS = cSRef.current;
        const carBot = carBotRef.current;
        const cName = cNameRef.current;
        const cDesc = cDescRef.current;
        const cMeta = cMetaRef.current;
        const ctrl = ctrlRef.current;
        const storyUI = storyUIRef.current;
        const sTitle = sTitleRef.current;
        const sSub = sSubRef.current;
        const sPara = sParaRef.current;
        const sRule = sRuleRef.current;
        const stat0 = stat0Ref.current;
        const stat1 = stat1Ref.current;
        const stat2 = stat2Ref.current;
        const sBtnWrap = sBtnWrapRef.current;
        const nav = navRef.current;
        const hint = hintRef.current;
        if (!outer || !stage || !bg || !heroImg || !heroCv || !storyEl || !storyCv ||
            !dissACv || !glow || !orbitBack || !ring || !glCv || !orbitEl || !orbTitle ||
            !oT || !oS || !chunksEl || !dissBCv || !carEl || !carTop || !cT || !cS ||
            !carBot || !cName || !cDesc || !ctrl || !storyUI || !sTitle || !sSub ||
            !sPara || !sRule || !stat0 || !stat1 || !stat2 || !sBtnWrap || !nav || !hint) {
            return;
        }
        let disposed = false;
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const heroCtx = heroCv.getContext("2d", { alpha: false });
        const storyCtx = storyCv.getContext("2d", { alpha: false });
        if (!heroCtx || !storyCtx)
            return;
        const dissA = new DissolveCanvas(dissACv);
        const dissB = new DissolveCanvas(dissBCv);
        const { grainTile, clayTile } = createTiles();
        const bgS = makeStoryBackground();
        const grainPat = heroCtx.createPattern(grainTile, "repeat");
        const sEls = [sSub, sPara, sRule, stat0, stat1, stat2, sBtnWrap];
        // Build dynamic orbit callouts and sprites
        orbitEl.querySelectorAll(".nvp-callout").forEach((n) => n.remove());
        chunksEl.innerHTML = "";
        const callEls = CALLOUTS.map((c) => {
            const el = document.createElement("div");
            el.className = "nvp-callout nvp-script";
            el.innerHTML = c.dot === "after" ? `${c.t}<b></b>` : `<b></b>${c.t}`;
            orbitEl.appendChild(el);
            return el;
        });
        const spriteUrls = makeOrbitSprites();
        const chunkEls = CHUNK_POS.map((_, idx) => {
            const d = document.createElement("div");
            d.className = "nvp-chunk";
            // Sprite as a child <img>, not an inline background data-URL: an inline
            // ~100KB data-URL made every per-frame transform write re-parse the style.
            const im = document.createElement("img");
            im.src = spriteUrls[idx];
            im.alt = "";
            im.draggable = false;
            im.style.cssText = "display:block;width:100%;height:100%;pointer-events:none";
            d.appendChild(im);
            chunksEl.appendChild(d);
            return d;
        });
        // Viewport state
        // The whole experience lives inside a centered container (.nvp-stage),
        // so every size is measured from it rather than from the window.
        let VW = stage.clientWidth || window.innerWidth;
        let VH = stage.clientHeight || window.innerHeight;
        let U = Math.min(VW / 1440, VH / 900);
        let uM = Math.min(VW / 390, VH / 844);
        let mobile = VW < 820 && VH > VW;
        let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        let WPP = (2 * 10 * Math.tan((9 * Math.PI) / 180)) / VH;
        const measure = () => {
            VW = stage.clientWidth || window.innerWidth;
            VH = stage.clientHeight || window.innerHeight;
            U = Math.min(VW / 1440, VH / 900);
            uM = Math.min(VW / 390, VH / 844);
            mobile = VW < 820 && VH > VW;
            dpr = Math.min(window.devicePixelRatio || 1, 1.5);
            WPP = (2 * 10 * Math.tan((9 * Math.PI) / 180)) / Math.max(VH, 1);
            stage.classList.toggle("nvp-m", mobile);
        };
        measure();
        const show = (el, on, disp = "block") => {
            const val = on ? disp : "none";
            if (el.style.display !== val)
                el.style.display = val;
        };
        const vis = (el, on) => {
            const val = on ? "visible" : "hidden";
            if (el.style.visibility !== val)
                el.style.visibility = val;
        };
        const reveal = (el, p, dy = 0, blur = 0) => {
            const e = easeOutCubic(clamp(p));
            el.style.opacity = e.toFixed(3);
            const ty = (1 - e) * dy * Math.max(U, 0.6);
            el.style.transform = ty > 0.01 ? `translateY(${ty.toFixed(2)}px)` : "none";
            const b = (1 - e) * blur;
            el.style.filter = b > 0.05 ? `blur(${b.toFixed(2)}px)` : "none";
        };
        const frameRect = () => {
            if (!mobile) {
                const s = Math.max(VW / 1920, VH / 1080);
                const w = 1920 * s;
                const h = 1080 * s;
                return { x: (VW - w) / 2, y: (VH - h) / 2, w, h };
            }
            const s = Math.min(1.9 * VW, 1.15 * VH) / 1920;
            const w = 1920 * s;
            const h = 1080 * s;
            return { x: (VW - w) / 2, y: 0.46 * VH - h / 2, w, h };
        };
        // GLB width / height (updated once the mesh is loaded)
        let jarAspect = 0.673;
        const heroPose = () => {
            const r = frameRect();
            // clip B ends on the jar: body width ≈ .298 of the frame, lid top at .196
            const h = (0.298 * r.w) / jarAspect;
            return { x: r.x + 0.502 * r.w, y: r.y + 0.196 * r.h + h / 2, h, rz: 0 };
        };
        const orbitPose = () => mobile
            ? { x: VW / 2, y: 0.4 * VH, h: 210 * uM, rz: -15 }
            : { x: VW / 2, y: 0.455 * VH, h: 420 * U, rz: -15 };
        const carPose = () => mobile
            ? { x: VW / 2, y: 0.43 * VH, h: 230 * uM, rz: 0 }
            : { x: VW / 2, y: 0.45 * VH, h: 340 * U, rz: 0 };
        /* -------------------- Hero Video Scrubber + Frame Cache -------------------- */
        const HV = {
            A: null,
            B: null,
            ok: false,
            want: { A: 0, B: 0 },
            blobs: [[], []],
            nFrames: [302, 302],
            bmps: new Map(),
            loading: new Set(),
            drawnG: -1,
        };
        let drawnP = -1;
        let forceHero = true;
        let heroDrawn = false;
        let lastSig = "";
        let dirty = true;
        let T = 0;
        let Tt = 0;
        let prevT = -1;
        let heroP = 0;
        let heroTarget = 0;
        const loadHeroClip = (src, key) => {
            const v = document.createElement("video");
            v.muted = true;
            v.playsInline = true;
            v.preload = "auto";
            v.setAttribute("playsinline", "");
            v.src = src;
            v.addEventListener("seeked", () => {
                if (!v.seeking && Math.abs(v.currentTime - HV.want[key]) > 0.012) {
                    v.currentTime = HV.want[key];
                }
                forceHero = true;
            });
            return new Promise((res) => {
                v.addEventListener("loadeddata", () => res(v), { once: true });
                v.addEventListener("error", () => res(null), { once: true });
                v.load();
            });
        };
        const cacheClipFrames = async (src, clipIdx) => {
            if (disposed)
                return;
            const v = document.createElement("video");
            v.muted = true;
            v.playsInline = true;
            v.preload = "auto";
            v.src = src;
            await new Promise((res, rej) => {
                v.onloadedmetadata = () => res();
                v.onerror = () => rej();
            }).catch(() => null);
            if (disposed || !v.duration)
                return;
            const fps = 30;
            const n = Math.max(1, Math.round(v.duration * fps));
            HV.nFrames[clipIdx] = n;
            // Cache at the clip's native resolution so frames stay sharp full-screen
            const cw = Math.min(v.videoWidth || 1280, 1280);
            const ch = Math.round((cw * (v.videoHeight || 720)) / (v.videoWidth || 1280));
            const cv = mkCanvas(cw, ch);
            const cx = cv.getContext("2d");
            if (!cx)
                return;
            const capture = (i) => {
                if (disposed || HV.blobs[clipIdx][i])
                    return;
                cx.drawImage(v, 0, 0, cw, ch);
                cv.toBlob((blob) => {
                    if (blob && !disposed)
                        HV.blobs[clipIdx][i] = blob;
                }, "image/jpeg", 0.93);
            };
            // Grab frame 0 before playback starts: rvfc often first fires a few frames in,
            // and a missing frame 0 made the resting hero show a later frame.
            if (v.readyState < 2) {
                await new Promise((res) => {
                    v.addEventListener("loadeddata", () => res(), { once: true });
                    v.addEventListener("error", () => res(), { once: true });
                });
            }
            if (disposed)
                return;
            if (v.readyState >= 2)
                capture(0);
            v.playbackRate = 2;
            try {
                await v.play();
                await new Promise((res) => {
                    v.onended = () => res();
                    const rvfc = v.requestVideoFrameCallback;
                    if (!rvfc) {
                        res();
                        return;
                    }
                    const cb = (_, md) => {
                        if (disposed) {
                            res();
                            return;
                        }
                        const i = Math.min(n - 1, Math.round(md.mediaTime * fps));
                        capture(i);
                        if (v.ended)
                            res();
                        else
                            rvfc.call(v, cb);
                    };
                    rvfc.call(v, cb);
                });
            }
            catch {
                // Fallback if autoplay blocked; live video seeking still works
            }
            for (let i = 1; i < n; i++) {
                if (!HV.blobs[clipIdx][i] && HV.blobs[clipIdx][i - 1]) {
                    HV.blobs[clipIdx][i] = HV.blobs[clipIdx][i - 1];
                }
            }
            v.pause();
            v.removeAttribute("src");
            v.load();
        };
        let videosStarted = false;
        const startHeroVideos = () => {
            if (videosStarted || disposed)
                return;
            videosStarted = true;
            Promise.all([
                loadHeroClip(`${ASSET}/clip-a.mp4`, "A"),
                loadHeroClip(`${ASSET}/clip-b.mp4`, "B"),
            ]).then(([a, b]) => {
                if (disposed || !a || !b)
                    return;
                HV.A = a;
                HV.B = b;
                HV.ok = true;
                forceHero = true;
                lastSig = "";
                cacheClipFrames(`${ASSET}/clip-a.mp4`, 0).then(() => {
                    if (!disposed)
                        cacheClipFrames(`${ASSET}/clip-b.mp4`, 1);
                });
            });
        };
        const seekVid = (key, t) => {
            const v = HV[key];
            if (!v)
                return;
            const clamped = clamp(t, 0, Math.max(0, v.duration - 0.05));
            HV.want[key] = clamped;
            if (!v.seeking && Math.abs(v.currentTime - clamped) > 0.012) {
                v.currentTime = clamped;
            }
        };
        const needGlobalIdx = (p) => {
            if (p < SPLIT) {
                return Math.min(HV.nFrames[0] - 1, Math.floor((p / SPLIT) * HV.nFrames[0]));
            }
            return (HV.nFrames[0] +
                Math.min(HV.nFrames[1] - 1, Math.floor(((p - SPLIT) / (1 - SPLIT)) * HV.nFrames[1])));
        };
        const blobOf = (g) => g < HV.nFrames[0] ? HV.blobs[0][g] : HV.blobs[1][g - HV.nFrames[0]];
        const drawHeroDecor = (r) => {
            heroCtx.save();
            heroCtx.globalCompositeOperation = "screen";
            const bl = heroCtx.createRadialGradient(VW * 0.18, VH * 0.08, 0, VW * 0.18, VH * 0.08, VH * 0.95);
            bl.addColorStop(0, "rgba(255,224,160,.22)");
            bl.addColorStop(1, "rgba(255,224,160,0)");
            heroCtx.fillStyle = bl;
            heroCtx.fillRect(0, 0, VW, VH);
            heroCtx.restore();
            if (grainPat) {
                heroCtx.save();
                heroCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
                heroCtx.globalCompositeOperation = "overlay";
                heroCtx.globalAlpha = 0.08;
                heroCtx.fillStyle = grainPat;
                heroCtx.fillRect(0, 0, VW, VH);
                heroCtx.restore();
            }
            if (mobile) {
                let g = heroCtx.createLinearGradient(0, r.y, 0, r.y + 90);
                g.addColorStop(0, "#E6DCC8");
                g.addColorStop(1, "rgba(230,220,200,0)");
                heroCtx.fillStyle = g;
                heroCtx.fillRect(0, r.y, VW, 90);
                g = heroCtx.createLinearGradient(0, r.y + r.h - 90, 0, r.y + r.h);
                g.addColorStop(0, "rgba(230,220,200,0)");
                g.addColorStop(1, "#E6DCC8");
                heroCtx.fillStyle = g;
                heroCtx.fillRect(0, r.y + r.h - 90, VW, 90);
            }
        };
        const paintHero = (src, r) => {
            heroCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
            heroCtx.fillStyle = "#E6DCC8";
            heroCtx.fillRect(0, 0, VW, VH);
            heroCtx.imageSmoothingQuality = "high";
            heroCtx.drawImage(src, r.x, r.y, r.w, r.h);
        };
        const toClose = [];
        let closeScheduled = false;
        const flushClose = (dl) => {
            closeScheduled = false;
            while (toClose.length && (!dl || dl.timeRemaining() > 2 || disposed))
                toClose.pop().close();
            if (toClose.length)
                scheduleClose();
        };
        const scheduleClose = () => {
            if (closeScheduled)
                return;
            closeScheduled = true;
            if ("requestIdleCallback" in window)
                requestIdleCallback(flushClose, { timeout: 4000 });
            else
                setTimeout(() => flushClose(), 500);
        };
        const closeLater = (bm) => {
            toClose.push(bm);
            scheduleClose();
        };
        const heroTick = () => {
            if (T >= 0.45)
                return;
            const dp = T > 0 ? 1 : heroP;
            const tp = T > 0 ? 1 : heroTarget;
            const cur = needGlobalIdx(dp);
            const tgt = needGlobalIdx(tp);
            // Until the user has actually reached (pinned) the section, show only the
            // exact first frame; never a "nearest" stand-in or a seeking video, so
            // nothing appears to play before the section is on screen.
            const resting = T === 0 && heroP === 0 && heroTarget === 0;
            // Prefetch ImageBitmaps around current & target frame
            const dir = tgt >= cur ? 1 : -1;
            const ahead = Math.min(28, Math.abs(tgt - cur));
            const want = [];
            for (let k = 0; k <= Math.max(ahead, 16); k++)
                want.push(cur + dir * k);
            for (let k = 1; k <= 6; k++)
                want.push(cur - dir * k);
            const total = HV.nFrames[0] + HV.nFrames[1];
            for (const g of want) {
                if (g < 0 || g >= total || HV.bmps.has(g) || HV.loading.has(g))
                    continue;
                if (HV.loading.size >= 16)
                    break;
                const b = blobOf(g);
                if (!b)
                    continue;
                HV.loading.add(g);
                createImageBitmap(b)
                    .then((bm) => {
                    if (disposed) {
                        bm.close();
                        return;
                    }
                    HV.loading.delete(g);
                    HV.bmps.set(g, bm);
                })
                    .catch(() => HV.loading.delete(g));
            }
            if (HV.bmps.size > 48) {
                let evicted = 0;
                for (const [k, bm] of HV.bmps) {
                    if (Math.abs(k - cur) <= 20 || Math.abs(k - tgt) <= 20)
                        continue;
                    // close() blocks the main thread on GPU sync, so defer it to idle time
                    closeLater(bm);
                    HV.bmps.delete(k);
                    if (k === HV.drawnG)
                        HV.drawnG = -1;
                    if (++evicted >= 4)
                        break;
                }
            }
            const exactBmp = HV.bmps.get(cur);
            if (exactBmp) {
                if (HV.drawnG !== cur || forceHero) {
                    const r = frameRect();
                    paintHero(exactBmp, r);
                    drawHeroDecor(r);
                    HV.drawnG = cur;
                    drawnP = dp;
                    forceHero = false;
                    if (!heroDrawn) {
                        heroDrawn = true;
                        heroImg.style.display = "none";
                    }
                }
                return;
            }
            // Check nearest cached bitmap within the same clip (avoids seeking blink)
            const clipStart = dp < SPLIT ? 0 : HV.nFrames[0];
            const clipEnd = dp < SPLIT ? HV.nFrames[0] - 1 : total - 1;
            let bestG = -1;
            let bestDist = 14;
            for (const g of HV.bmps.keys()) {
                if (g < clipStart || g > clipEnd)
                    continue;
                const d = Math.abs(g - cur);
                if (d < bestDist) {
                    bestDist = d;
                    bestG = g;
                }
            }
            const nearOk = bestG >= 0 && bestDist <= 5;
            if (resting)
                return;
            if (HV.ok && HV.A && HV.B) {
                const ta = clamp(dp / SPLIT, 0, 1);
                const tb = clamp((dp - SPLIT) / (1 - SPLIT), 0, 1);
                seekVid("A", ta * HV.A.duration);
                if (dp >= SPLIT)
                    seekVid("B", tb * HV.B.duration);
                const v = dp < SPLIT ? HV.A : HV.B;
                if (!nearOk && v.readyState >= 2 && !v.seeking && v.videoWidth > 0) {
                    if (forceHero || Math.abs(dp - drawnP) >= 1e-4) {
                        const r = frameRect();
                        paintHero(v, r);
                        drawHeroDecor(r);
                        drawnP = dp;
                        HV.drawnG = -1;
                        forceHero = false;
                        if (!heroDrawn) {
                            heroDrawn = true;
                            heroImg.style.display = "none";
                        }
                    }
                    return;
                }
            }
            if (bestG >= 0 && HV.drawnG !== bestG) {
                const nearBmp = HV.bmps.get(bestG);
                if (nearBmp) {
                    const r = frameRect();
                    paintHero(nearBmp, r);
                    drawHeroDecor(r);
                    HV.drawnG = bestG;
                    drawnP = dp;
                    forceHero = false;
                    if (!heroDrawn) {
                        heroDrawn = true;
                        heroImg.style.display = "none";
                    }
                }
            }
        };
        /* -------------------- 3D Jars (Three.js) -------------------- */
        let renderer = null;
        let scene = null;
        let camera = null;
        let pmremRT = null;
        const jars = new Array(N).fill(null);
        let gheeTexForStory = null;
        const photo = new Image();
        photo.src = `${ASSET}/jar-photo.jpg`;
        const photoReady = new Promise((res) => {
            photo.onload = () => res(true);
            photo.onerror = () => res(false);
        });
        const radAt = (y) => {
            for (let i = 1; i < GHEE_PROFILE.length - 1; i++) {
                if (y <= GHEE_PROFILE[i][1]) {
                    const a = GHEE_PROFILE[i - 1];
                    const b = GHEE_PROFILE[i];
                    return lerp(a[0], b[0], seg(y, a[1], b[1]));
                }
            }
            return 0.27;
        };
        const setFill = (j, level, streamR, topY) => {
            if (level >= 1) {
                j.plane.constant = 10;
                j.disc.visible = false;
            }
            else {
                const y = lerp(-0.46, 0.33, level);
                j.plane.constant = y;
                j.disc.visible = true;
                j.disc.position.y = y;
                j.disc.scale.setScalar(Math.max(0.01, radAt(y) - 0.004));
            }
            if (j.stream) {
                const y = level >= 1 ? 0.33 : lerp(-0.46, 0.33, level);
                if (streamR > 0.001) {
                    j.stream.visible = true;
                    j.stream.scale.set(streamR, topY - y, streamR);
                    j.stream.position.set(0, (topY + y) / 2, 0);
                }
                else {
                    j.stream.visible = false;
                }
            }
        };
        const applyPose = (j, p, spin = 0) => {
            j.root.position.set((p.x - VW / 2) * WPP, (VH / 2 - p.y) * WPP, 0);
            j.root.scale.setScalar(p.h * WPP);
            j.root.rotation.z = (p.rz * Math.PI) / 180;
            j.spin.rotation.y = spin;
            j.root.updateMatrixWorld(true);
            j.planeW.copy(j.plane).applyMatrix4(j.root.matrixWorld);
        };
        const setBright = (j, b) => {
            if (j.b === b)
                return;
            j.b = b;
            for (const t of j.mats) {
                t.m.color.copy(t.base).multiplyScalar(b);
                if (t.em && "emissive" in t.m)
                    t.m.emissive.copy(t.em).multiplyScalar(b);
            }
        };
        const rowPos = () => {
            if (T < 3)
                return { pos: 0, frac: 0 };
            const k = Math.min(Math.floor(T - 3 + 1e-9), N - 2);
            const frac = clamp(T - 3 - k);
            return { pos: T >= LAST ? N - 1 : k + easeOutQuart(frac), frac };
        };
        const rowState = (i, base) => {
            const { pos, frac } = rowPos();
            const d = i - pos;
            const ad = Math.abs(d);
            const sg = Math.sign(d) || 0;
            const slots = mobile ? SLOTS_M : SLOTS;
            let x = base.x + sg * lerpThrough(slots, ad) * VW;
            const sc = lerpThrough(SCALES, ad);
            const h = base.h * sc;
            const y = base.y - (1 - sc) * base.h * 0.06;
            let rz = -sg * (12 * Math.min(ad, 1) + 2 * Math.max(ad - 1, 0));
            let spin = T >= 3 ? -TAU * (1 - easeOutQuart(frac)) : 0;
            if (i >= 1 && T < 3) {
                const e = easeOutQuart(clamp(seg(T, 2.3, 3) * 1.3 - 0.06 * i));
                x += (1 - e) * 0.75 * VW;
                spin += (1 - e) * TAU;
            }
            spin -= clamp(d * 0.22, -0.5, 0.5);
            if (ad < 0.5)
                rz += Math.sin(TAU * frac) * (1 - frac) * 5;
            const bright = Math.max(0.18, lerp(1, 0.3, clamp(ad)) - 0.04 * Math.max(ad - 1, 0));
            return { pose: { x, y, h, rz }, spin, bright };
        };
        const sizeGL = () => {
            if (!renderer || !camera)
                return;
            renderer.setPixelRatio(dpr);
            renderer.setSize(VW, VH, false);
            camera.aspect = VW / Math.max(VH, 1);
            camera.updateProjectionMatrix();
        };
        const nextFrame = () => new Promise((r) => requestAnimationFrame(() => r()));
        const initAndLoadJars = async () => {
            try {
                renderer = new THREE.WebGLRenderer({
                    canvas: glCv,
                    alpha: true,
                    antialias: true,
                    powerPreference: "high-performance",
                });
                renderer.toneMapping = THREE.ACESFilmicToneMapping;
                renderer.toneMappingExposure = 1.05;
                renderer.outputColorSpace = THREE.SRGBColorSpace;
                renderer.setClearColor(0x000000, 0);
                renderer.localClippingEnabled = true;
                scene = new THREE.Scene();
                const pmrem = new THREE.PMREMGenerator(renderer);
                const envScene = new RoomEnvironment();
                pmremRT = pmrem.fromScene(envScene, 0.04);
                scene.environment = pmremRT.texture;
                envScene.dispose();
                pmrem.dispose();
                const sun = new THREE.DirectionalLight(0xffffff, 0.9);
                sun.position.set(-3, 5, 6);
                scene.add(sun);
                camera = new THREE.PerspectiveCamera(18, 1, 0.1, 100);
                camera.position.set(0, 0, 10);
                sizeGL();
                const ok = await photoReady;
                if (!ok || disposed)
                    return;
                try {
                    await Promise.all([
                        document.fonts.load(`600 40px ${getComputedStyle(outer)
                            .getPropertyValue("--font-inter")
                            .trim() || '"Inter"'}`),
                        document.fonts.ready,
                    ]);
                }
                catch {
                    // Proceed even if font readiness rejects
                }
                if (disposed)
                    return;
                const { gheeTex } = buildGheeTextureFromPhoto(photo);
                gheeTexForStory = gheeTex;
                // The jar: white_mesh.glb (positions only), normalised to height 1,
                // split into body + lid, with a cylindrical UV for the photo texture.
                const gltf = await new GLTFLoader().loadAsync(`${ASSET}/jar.glb`);
                if (disposed)
                    return;
                gltf.scene.updateMatrixWorld(true);
                let srcMesh = null;
                gltf.scene.traverse((o) => {
                    if (!srcMesh && o.isMesh)
                        srcMesh = o;
                });
                if (!srcMesh)
                    return;
                const m0 = srcMesh;
                const geo = m0.geometry.clone();
                geo.applyMatrix4(m0.matrixWorld);
                geo.computeBoundingBox();
                const bb = geo.boundingBox;
                // read the extents now: translate()/scale() below recompute boundingBox in place
                const bw = bb.max.x - bb.min.x;
                const bh = bb.max.y - bb.min.y;
                const sc = 1 / bh;
                geo.translate(-(bb.min.x + bb.max.x) / 2, -(bb.min.y + bb.max.y) / 2, -(bb.min.z + bb.max.z) / 2);
                geo.scale(sc, sc, sc);
                const pos = geo.attributes.position;
                const uvArr = new Float32Array(pos.count * 2);
                for (let k = 0; k < pos.count; k++) {
                    const x = pos.getX(k);
                    const y = pos.getY(k);
                    const z = pos.getZ(k);
                    uvArr[k * 2] = 0.5 + Math.atan2(x, z) / TAU;
                    uvArr[k * 2 + 1] = clamp(y + 0.5, 0, 1);
                }
                geo.setAttribute("uv", new THREE.BufferAttribute(uvArr, 2));
                if (!geo.index) {
                    const idx = new Uint32Array(pos.count);
                    for (let k = 0; k < pos.count; k++)
                        idx[k] = k;
                    geo.setIndex(new THREE.BufferAttribute(idx, 1));
                }
                geo.computeVertexNormals();
                const index = geo.index;
                const bodyIdx = [];
                const lidIdx = [];
                for (let t = 0; t < index.count; t += 3) {
                    const a = index.getX(t);
                    const b = index.getX(t + 1);
                    const c2 = index.getX(t + 2);
                    const cy = (pos.getY(a) + pos.getY(b) + pos.getY(c2)) / 3;
                    (cy > NP_LID_Y ? lidIdx : bodyIdx).push(a, b, c2);
                }
                const bodyGeo = geo.clone();
                bodyGeo.setIndex(bodyIdx);
                const lidGeo = geo.clone();
                lidGeo.setIndex(lidIdx);
                if (bw > 0 && bh > 0)
                    jarAspect = bw / bh;
                const fam = `${getComputedStyle(outer).getPropertyValue("--font-inter").trim() || '"Inter"'}, system-ui, sans-serif`;
                for (let i = 0; i < N; i++) {
                    if (disposed)
                        return;
                    await nextFrame();
                    if (disposed || !scene)
                        return;
                    const texCv = buildJarTexture(photo, {
                        buffalo: items[i].buffalo,
                        oneLitre: items[i].oneLitre,
                        fontFamily: fam,
                    });
                    const tex = new THREE.CanvasTexture(texCv);
                    tex.colorSpace = THREE.SRGBColorSpace;
                    tex.anisotropy = 8;
                    tex.wrapS = THREE.RepeatWrapping;
                    tex.needsUpdate = true;
                    const root = new THREE.Group();
                    const spin = new THREE.Group();
                    const lidG = new THREE.Group();
                    const mats = [];
                    const mkMat = () => {
                        // Unlit: the studio lighting is already in the photo
                        const m = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
                        mats.push({ m, base: m.color.clone(), em: null });
                        return m;
                    };
                    const plane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 10);
                    const planeW = new THREE.Plane();
                    const body = new THREE.Mesh(bodyGeo, mkMat());
                    const lid = new THREE.Mesh(lidGeo, mkMat());
                    const disc = new THREE.Mesh();
                    disc.visible = false;
                    [body, lid].forEach((m) => {
                        m.frustumCulled = false;
                    });
                    lidG.add(lid);
                    spin.add(body, lidG);
                    root.add(spin);
                    root.visible = false;
                    scene.add(root);
                    const j = {
                        i,
                        root,
                        spin,
                        lidG,
                        lid,
                        mats,
                        plane,
                        planeW,
                        disc,
                        b: 1,
                    };
                    if (i === 0) {
                        const sm = new THREE.MeshPhysicalMaterial({
                            color: 0xf2ad2a,
                            emissive: 0x6b3a00,
                            roughness: 0.08,
                            clearcoat: 1,
                            transparent: true,
                            opacity: 0.96,
                        });
                        const st = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 20, 1, true), sm);
                        st.visible = false;
                        st.frustumCulled = false;
                        root.add(st);
                        j.stream = st;
                    }
                    jars[i] = j;
                    dirty = true;
                    lastSig = "";
                }
                for (const j of jars) {
                    if (!j || disposed || !renderer)
                        continue;
                    for (const t of j.mats) {
                        const map = t.m.map;
                        const bumpMap = t.m.bumpMap;
                        if (map) {
                            try {
                                renderer.initTexture(map);
                            }
                            catch {
                                // ignore
                            }
                        }
                        if (bumpMap) {
                            try {
                                renderer.initTexture(bumpMap);
                            }
                            catch {
                                // ignore
                            }
                        }
                    }
                    await nextFrame();
                }
                if (!disposed && renderer && scene && camera) {
                    jars.forEach((j) => j && (j.root.visible = true));
                    try {
                        // Compile in parallel (KHR_parallel_shader_compile) and do one warm-up
                        // render now, so the first scroll into the 3D stage does not freeze
                        // ~400ms on shader linking.
                        await renderer.compileAsync(scene, camera);
                        if (!disposed && glCv.style.visibility === "hidden") {
                            renderer.render(scene, camera);
                        }
                    }
                    catch {
                        // ignore
                    }
                    if (disposed)
                        return;
                    jars.forEach((j) => j && (j.root.visible = false));
                    lastSig = "";
                    dirty = true;
                }
            }
            catch (err) {
                console.error("Navprana 3D jars initialization failed:", err);
            }
        };
        const renderGL = () => {
            if (!renderer || !scene || !camera)
                return;
            const op = ((1 - seg(T, LAST + 0.25, LAST + 0.45)) *
                (HV.ok && T === 0 ? seg(heroP, 0.985, 0.999) : 1)).toFixed(3);
            if (glCv.style.opacity !== op)
                glCv.style.opacity = op;
            const rc = jars.reduce((n, j) => n + (j ? 1 : 0), 0);
            const sig = `${T.toFixed(5)}|${T === 0 ? heroP.toFixed(4) : ""}|${VW}|${VH}|${rc}|${mobile}|${HV.ok ? 1 : 0}`;
            if (sig === lastSig)
                return;
            lastSig = sig;
            let any = false;
            for (let i = 0; i < N; i++) {
                const j = jars[i];
                if (!j)
                    continue;
                let v = false;
                if (T > LAST + 0.45) {
                    v = false;
                }
                else if (i === 0) {
                    if (T === 0) {
                        // only on clip B's final frames: the camera is still pushing in before that
                        if (HV.ok && heroP > 0.985) {
                            v = true;
                            const p = heroPose();
                            applyPose(j, p);
                            setBright(j, 1);
                            j.lid.visible = true;
                            j.lidG.position.y = 0;
                            setFill(j, 1, 0, 0);
                        }
                    }
                    else {
                        v = true;
                        setFill(j, 1, 0, 0);
                        if (T <= 1) {
                            const p = heroPose();
                            applyPose(j, p);
                            setBright(j, 1);
                            j.lid.visible = true;
                            j.lidG.position.y = 0;
                        }
                        else {
                            j.lid.visible = true;
                            j.lidG.position.y = 0;
                            if (T <= 2) {
                                applyPose(j, lerpPose(heroPose(), orbitPose(), easeInOutCubic(seg(T, 1, 1.4))));
                                setBright(j, 1);
                            }
                            else if (T < 3) {
                                applyPose(j, lerpPose(orbitPose(), carPose(), easeInOutCubic(seg(T, 2.2, 2.8))));
                                setBright(j, 1);
                            }
                            else {
                                const r = rowState(0, carPose());
                                applyPose(j, r.pose, r.spin);
                                setBright(j, r.bright);
                            }
                        }
                    }
                }
                else if (T > 2.25) {
                    v = true;
                    j.lid.visible = true;
                    j.lidG.position.y = 0;
                    setFill(j, 1, 0, 0);
                    const r = rowState(i, carPose());
                    applyPose(j, r.pose, r.spin);
                    setBright(j, r.bright);
                }
                j.root.visible = v;
                any = any || v;
            }
            vis(glCv, any);
            if (any)
                renderer.render(scene, camera);
        };
        /* -------------------- Layout & Per-State UI -------------------- */
        let carBase = carPose();
        const layout = () => {
            const m = mobile;
            const sp = Math.max(U, 0.6);
            const o = orbitPose();
            const r = o.h * (m ? 0.66 : 0.64);
            orbitBack.style.left = `${o.x - r - 2}px`;
            orbitBack.style.top = `${o.y - r - 2}px`;
            orbitBack.setAttribute("width", String(2 * r + 4));
            orbitBack.setAttribute("height", String(2 * r + 4));
            orbitBack.style.width = `${2 * r + 4}px`;
            orbitBack.style.height = `${2 * r + 4}px`;
            ring.setAttribute("cx", String(r + 2));
            ring.setAttribute("cy", String(r + 2));
            ring.setAttribute("r", String(r));
            orbTitle.style.top = `${o.y + r + (m ? 0.78 * r : 58 * U)}px`;
            oS.style.marginTop = `${10 * sp}px`;
            const cw = m ? 54 * uM : 78 * U;
            chunkEls.forEach((el, i) => {
                const [px, py] = CHUNK_POS[i];
                el.style.width = `${cw}px`;
                el.style.height = `${cw}px`;
                el.style.left = `${o.x + px * r - cw / 2}px`;
                el.style.top = `${o.y + py * r - cw / 2}px`;
            });
            const od = orbitEl.style.display;
            const ov = orbitEl.style.visibility;
            orbitEl.style.display = "block";
            orbitEl.style.visibility = "hidden";
            callEls.forEach((el, i) => {
                const c = CALLOUTS[i];
                const p = m ? CALLOUTS_M[i] : c.p;
                el.style.fontSize = m ? `${15 * uM}px` : "";
                const w = el.offsetWidth;
                const h = el.offsetHeight;
                const ax = o.x + p[0] * r;
                const ay = o.y + p[1] * r;
                let left = m ? ax - w / 2 : c.al === "r" ? ax - w : ax;
                left = clamp(left, 8, Math.max(8, VW - 8 - w));
                el.style.left = `${left}px`;
                el.style.top = `${ay - h / 2}px`;
            });
            orbitEl.style.display = od;
            orbitEl.style.visibility = ov;
            carBase = carPose();
            carTop.style.top = `${(m ? 0.08 : 0.075) * VH}px`;
            cS.style.marginTop = `${12 * sp}px`;
            carBot.style.top = `${carBase.y + carBase.h / 2 + (m ? 34 : 46 * Math.max(U, 0.55))}px`;
            cDesc.style.marginTop = `${10 * sp}px`;
            ctrl.style.marginTop = `${22 * sp}px`;
            glow.style.width = `${1.25 * carBase.h}px`;
            glow.style.height = `${0.3 * carBase.h}px`;
            glow.style.left = `${VW / 2 - 0.625 * carBase.h}px`;
            glow.style.top = `${carBase.y + 0.47 * carBase.h - 0.15 * carBase.h}px`;
        };
        const sizeStory = () => {
            const w = Math.min(VW, 1280);
            const h = Math.round((mobile ? VH * 0.54 : VH) * (w / Math.max(VW, 1)));
            storyCv.width = w;
            storyCv.height = h;
        };
        const sizeAll = () => {
            heroCv.width = Math.round(VW * dpr);
            heroCv.height = Math.round(VH * dpr);
            dissA.resize(VW, VH);
            dissB.resize(VW, VH);
            sizeGL();
            sizeStory();
            layout();
            forceHero = true;
            lastSig = "";
            dirty = true;
        };
        let storyOn = false;
        let lastTxtIdx = -1;
        let lastTxtLang = "en";
        let lastBg = "";
        const updateUI = () => {
            const bc = stageColor(T, LAST);
            if (bc !== lastBg) {
                bg.style.background = bc;
                lastBg = bc;
            }
            const nv = 1 - seg(T, 0, 0.3);
            nav.style.opacity = nv.toFixed(3);
            vis(nav, nv > 0);
            const hv = T < 0.45;
            vis(heroCv, hv);
            if (!heroDrawn)
                vis(heroImg, hv);
            const hp = heroPose();
            if (T < 2) {
                dissA.draw(easeInOutCubic(seg(T, 0, 0.45)), "#F7F3EA", hp.x, hp.y, reduced);
            }
            else {
                const op = orbitPose();
                dissA.draw(easeInOutCubic(seg(T, 2, 2.35)), "#181208", op.x, op.y, reduced);
            }
            dissB.draw(easeInOutCubic(seg(T, LAST, LAST + 0.45)), "#EAE0CE", carBase.x, carBase.y, reduced);
            const ov = T > 1 && T < 2.35;
            show(orbitEl, ov);
            show(chunksEl, ov);
            show(orbitBack, ov);
            if (ov) {
                const fo = 1 - seg(T, 2, 2.2);
                orbitEl.style.opacity = fo.toFixed(3);
                chunksEl.style.opacity = fo.toFixed(3);
                orbitBack.style.opacity = (easeOutCubic(seg(T, 1.1, 1.4)) * fo).toFixed(3);
                reveal(oT, seg(T, 1.05, 1.5), 0, 10);
                reveal(oS, seg(T, 1.12, 1.55), 0, 8);
                callEls.forEach((el, i) => {
                    const text = langRef.current === "hi" ? CALLOUTS_HI[i] : CALLOUTS[i].t;
                    if (el.dataset.lang !== langRef.current) {
                        el.dataset.lang = langRef.current;
                        el.innerHTML = CALLOUTS[i].dot === "after" ? `${text}<b></b>` : `<b></b>${text}`;
                        layout();
                    }
                    reveal(el, seg(T, 1.22 + 0.12 * i, 1.48 + 0.12 * i), 0, 6);
                });
                chunkEls.forEach((el, i) => {
                    const p = seg(T, 1.12 + 0.05 * i, 1.35 + 0.05 * i);
                    el.dataset.p = String(p);
                    el.style.opacity = easeOutCubic(p).toFixed(3);
                });
            }
            const cv = T > 2.3 && T < LAST + 0.5;
            show(carEl, cv);
            show(glow, cv);
            if (cv) {
                const { pos, frac } = rowPos();
                const fout = 1 - seg(T, LAST, LAST + 0.25);
                reveal(cT, seg(T, 2.55, 2.95) * fout, 14, 6);
                reveal(cS, seg(T, 2.6, 3) * fout, 14);
                const idx = Math.round(pos);
                if (idx !== lastTxtIdx || lastTxtLang !== langRef.current) {
                    lastTxtIdx = idx;
                    lastTxtLang = langRef.current;
                    activeFlavorRef.current = idx;
                    setActiveFlavorIdx(idx);
                    const f = items[idx];
                    cName.textContent = langRef.current === "hi" ? f.nameHi : f.name;
                    cName.style.color = f.ink;
                    cDesc.textContent = langRef.current === "hi" ? f.descHi : f.desc;
                    if (cMeta) {
                        const price = f.price != null ? ` · ₹${f.price.toLocaleString("en-IN")}` : "";
                        cMeta.textContent = `${f.size}${price}`;
                    }
                }
                const to = seg(T, 2.65, 3) * fout * (1 - Math.sin(Math.PI * frac));
                cName.style.opacity = to.toFixed(3);
                cDesc.style.opacity = to.toFixed(3);
                const ty = `${((1 - to) * 10).toFixed(2)}px`;
                cName.style.transform = `translateY(${ty})`;
                cDesc.style.transform = `translateY(${ty})`;
                if (cMeta) {
                    cMeta.style.opacity = to.toFixed(3);
                    cMeta.style.transform = `translateY(${ty})`;
                }
                reveal(ctrl, seg(T, 2.7, 3.05) * fout, 14);
                ctrl.style.pointerEvents = T >= 3 && T <= LAST ? "auto" : "none";
                const f0 = Math.floor(pos);
                const f1 = Math.min(N - 1, Math.ceil(pos));
                glow.style.background = `radial-gradient(closest-side, ${mixHex(items[f0].glow, items[f1].glow, pos - f0)}, transparent)`;
                glow.style.opacity = (seg(T, 2.5, 3) * (1 - seg(T, LAST, LAST + 0.3))).toFixed(3);
            }
            const sv = T > LAST + 0.4;
            show(storyEl, sv);
            show(storyUI, sv);
            if (storyVid) {
                if (sv) {
                    if (!storyVid.src)
                        storyVid.src = `${ASSET}/story.mp4`;
                    if (storyVid.paused)
                        storyVid.play().catch(() => undefined);
                }
                else if (!storyVid.paused) {
                    storyVid.pause();
                }
            }
            if (sv) {
                storyOn = true;
                storyEl.style.opacity = easeOutCubic(seg(T, LAST + 0.45, LAST + 0.7)).toFixed(3);
                reveal(sTitle, seg(T, LAST + 0.55, LAST + 0.8), 0, 10);
                sEls.forEach((el, i) => reveal(el, seg(T, LAST + 0.6 + 0.035 * i, LAST + 0.8 + 0.03 * i), 16));
            }
            else {
                storyOn = false;
            }
        };
        const bobChunks = (now) => {
            const t = now / 1000;
            const k = 4 * Math.max(U, 0.6);
            chunkEls.forEach((el, i) => {
                const p = parseFloat(el.dataset.p || "0");
                const s = lerp(0.6, 1, easeOutBack(clamp(p), 1.6));
                const ty = Math.sin(2.1 * t + 1.7 * i) * k;
                const rot = CHUNK_POS[i][2] + Math.sin(1.6 * t + i) * 4;
                el.style.transform = `translateY(${ty.toFixed(2)}px) rotate(${rot.toFixed(2)}deg) scale(${s.toFixed(3)})`;
            });
        };
        /* -------------------- Scroll Sync & Main RAF Loop -------------------- */
        let active = true;
        let rafId = 0;
        let lastTime = performance.now();
        // Cached geometry: reading layout every frame forced a synchronous reflow
        // (the main cause of the "sticky" scroll). Refresh only on resize/layout change.
        let outerTopDoc = 0;
        let maxScrollCached = 1;
        const header = document.querySelector("header");
        const syncTop = () => {
            const hb = header ? Math.max(0, header.getBoundingClientRect().bottom) : 0;
            outer.style.setProperty("--nvp-top", `${Math.round(hb + 12)}px`);
        };
        syncTop();
        const headerRO = header ? new ResizeObserver(() => {
            syncTop();
            measureScroll();
        }) : null;
        if (header && headerRO)
            headerRO.observe(header);
        const measureScroll = () => {
            const stickyTop = parseFloat(getComputedStyle(stage).top) || 0;
            outerTopDoc = window.scrollY + outer.getBoundingClientRect().top - stickyTop;
            maxScrollCached = Math.max(1, outer.offsetHeight - stage.offsetHeight);
        };
        measureScroll();
        const layoutRO = new ResizeObserver(() => {
            const w = stage.clientWidth;
            const h = stage.clientHeight;
            if (w !== VW || h !== VH)
                onResize();
            else
                measureScroll();
        });
        layoutRO.observe(document.body);
        layoutRO.observe(outer);
        let scrollYCached = window.scrollY;
        const onScrollCache = () => {
            scrollYCached = window.scrollY;
        };
        window.addEventListener("scroll", onScrollCache, { passive: true });
        const syncFromScroll = () => {
            const p = clamp((scrollYCached - outerTopDoc) / maxScrollCached, 0, 1);
            const mapped = mapScrollToTargets(p, N);
            if (mapped.Tt === 0 && T > 0) {
                heroTarget = 0.97;
            }
            else {
                heroTarget = mapped.heroTarget;
            }
            Tt = mapped.Tt;
        };
        const frame = (now) => {
            if (disposed)
                return;
            if (!active) {
                rafId = 0;
                return;
            }
            rafId = requestAnimationFrame(frame);
            const dt = Math.min(0.1, (now - lastTime) / 1000);
            lastTime = now;
            syncFromScroll();
            heroP += (heroTarget - heroP) * (1 - Math.exp(-14 * dt));
            if (Math.abs(heroTarget - heroP) < 1e-4)
                heroP = heroTarget;
            if (T !== Tt) {
                const dir = Math.sign(Tt - T);
                const s = dir > 0 ? Math.floor(T + 1e-9) : Math.ceil(T - 1e-9) - 1;
                const bound = dir > 0 ? Math.floor(T + 1e-9) + 1 : Math.ceil(T - 1e-9) - 1;
                const dur = reduced ? 0.25 : durOf(s, LAST);
                const catchup = Math.abs(Tt - T) > 1.35 ? 1 + Math.abs(Tt - T) * 1.5 : 1;
                let nt = T + (dir * dt * catchup) / dur;
                nt = dir > 0 ? Math.min(nt, bound, Tt) : Math.max(nt, bound, Tt);
                T = nt;
            }
            if (T === 0 || prevT === 0) {
                const ho = T > 0 ? "0" : (0.6 * (1 - seg(heroP, 0, 0.06))).toFixed(3);
                if (hint.style.opacity !== ho)
                    hint.style.opacity = ho;
            }
            heroTick();
            if (T !== prevT || dirty || lastTxtLang !== langRef.current) {
                updateUI();
                prevT = T;
                dirty = false;
            }
            if (T > 1 && T < 2.35)
                bobChunks(now);
            // The canvas painting is only a fallback until the story video has frames
            if (storyOn && !(storyVid && storyVid.readyState >= 2)) {
                drawStoryFrame(storyCtx, storyCv.width, storyCv.height, now / 1000, bgS, clayTile, grainTile, gheeTexForStory);
            }
            renderGL();
        };
        const startLoop = () => {
            if (!rafId && !disposed) {
                lastTime = performance.now();
                rafId = requestAnimationFrame(frame);
            }
        };
        function onResize() {
            measure();
            measureScroll();
            sizeAll();
        }
        window.addEventListener("resize", onResize);
        // NOTE: there used to be non-passive wheel/touchmove listeners on window
        // here that swallowed scrolling until the last state finished animating.
        // A non-passive wheel listener takes scrolling off the compositor thread
        // for the whole page (and each event read layout), which is what made
        // scrolling feel laggy. Scrolling is now never blocked; the state machine
        // already catches up on its own (see `catchup` in frame()).
        // Preload videos when section approaches viewport
        const preloadIO = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                startHeroVideos();
                preloadIO.disconnect();
            }
        }, { rootMargin: "1600px" });
        preloadIO.observe(outer);
        // Pause RAF when section is completely offscreen
        const activeIO = new IntersectionObserver(([entry]) => {
            active = entry.isIntersecting;
            if (active) {
                dirty = true;
                startLoop();
            }
        }, { rootMargin: "200px" });
        activeIO.observe(outer);
        sizeAll();
        document.fonts?.ready.then(() => {
            if (!disposed)
                layout();
        });
        initAndLoadJars();
        startLoop();
        return () => {
            disposed = true;
            if (rafId)
                cancelAnimationFrame(rafId);
            window.removeEventListener("resize", onResize);
            preloadIO.disconnect();
            activeIO.disconnect();
            layoutRO.disconnect();
            headerRO?.disconnect();
            window.removeEventListener("scroll", onScrollCache);
            HV.bmps.forEach((bmp) => bmp.close());
            toClose.forEach((bmp) => bmp.close());
            toClose.length = 0;
            HV.bmps.clear();
            if (HV.A) {
                HV.A.pause();
                HV.A.removeAttribute("src");
                HV.A.load();
            }
            if (HV.B) {
                HV.B.pause();
                HV.B.removeAttribute("src");
                HV.B.load();
            }
            pmremRT?.dispose();
            renderer?.dispose();
        };
    }, []);
    return (<section id="bilona-story" ref={outerRef} aria-label="NavPrana A2 bilona ghee, from pour to jar" className="nvp-outer relative w-full" style={{ height: "920vh" }}>
      <div ref={stageRef} className="nvp-stage">
        <div ref={bgRef} className="nvp-bg nvp-layer"/>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={heroImgRef} aria-hidden="true" src={`${ASSET}/hero-poster.jpg`} alt="" className="nvp-hero-img nvp-layer" decoding="async"/>
        <canvas ref={heroCvRef} className="nvp-layer"/>

        <div ref={storyRef} className="nvp-story nvp-layer">
          <canvas ref={storyCvRef} className="nvp-story-cv"/>
          <video ref={storyVidRef} className="nvp-story-vid" poster={`${ASSET}/story-poster.jpg`} muted loop playsInline preload="none" aria-hidden="true"/>
          <div className="nvp-story-shade"/>
        </div>

        <canvas ref={dissARef} className="nvp-layer" style={{ visibility: "hidden" }}/>
        <div ref={glowRef} className="nvp-glow nvp-layer"/>

        <svg ref={orbitBackRef} className="nvp-orbit-back nvp-layer" xmlns="http://www.w3.org/2000/svg">
          <circle ref={ringRef} fill="none" stroke="#3D2817" strokeOpacity=".38" strokeWidth="1.3" strokeDasharray="1.2 6.5" strokeLinecap="round"/>
        </svg>

        <canvas ref={glCvRef} className="nvp-layer" style={{ visibility: "hidden" }}/>

        {/* Orbit layer */}
        <div ref={orbitRef} className="nvp-orbit nvp-layer">
          <div ref={orbTitleRef} className="nvp-col">
            <div ref={oTRef} className="nvp-o-t nvp-serif">
              {lang === "hi" ? "A2 बिलोना घी" : "A2 BILONA GHEE"}
            </div>
            <div ref={oSRef} className="nvp-o-s nvp-script">
              {lang === "hi"
            ? "मिट्टी की हांडी में भोर बेला मथा गया"
            : "hand-churned at dawn in clay pots"}
            </div>
          </div>
        </div>
        <div ref={chunksRef} className="nvp-chunks nvp-layer"/>

        <canvas ref={dissBRef} className="nvp-layer" style={{ visibility: "hidden" }}/>

        {/* 3D Carousel UI */}
        <div ref={carRef} className="nvp-car nvp-layer">
          <div ref={carTopRef} className="nvp-col">
            <div ref={cTRef} className="nvp-c-t nvp-serif">
              {lang === "hi" ? "हाथ से मथा हुआ" : "CHURNED BY HAND"}
            </div>
            <div ref={cSRef} className="nvp-c-s nvp-script">
              {lang === "hi"
            ? "धीमी आंच पर छोटे बैच में पकाया"
            : "slow-simmered in small batches"}
            </div>
          </div>

          <div ref={carBotRef} className="nvp-col">
            <div ref={cNameRef} className="nvp-c-name nvp-script"/>
            <div ref={cDescRef} className="nvp-c-desc"/>
            <div ref={cMetaRef} className="nvp-c-meta"/>
            <div ref={ctrlRef} className="nvp-ctrl">
              <button type="button" className="nvp-arrow" onClick={() => handleStepCarousel(-1)} disabled={activeFlavorIdx === 0} aria-label="Previous ghee">
                <svg viewBox="0 0 16 16">
                  <path d="M10 3 5 8l5 5"/>
                </svg>
              </button>
              {items[activeFlavorIdx]?.id != null ? (<button type="button" className="nvp-pill" onClick={handleAddToCart} disabled={adding}>
                  {lang === "hi" ? "कार्ट में जोड़ें" : "Add to cart"}
                </button>) : (<Link href={items[activeFlavorIdx]?.href || "/products"} className="nvp-pill">
                  {lang === "hi" ? "देखें" : "View product"}
                </Link>)}
              <button type="button" className="nvp-arrow" onClick={() => handleStepCarousel(1)} disabled={activeFlavorIdx === N - 1} aria-label="Next ghee">
                <svg viewBox="0 0 16 16">
                  <path d="m6 3 5 5-5 5"/>
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Story editorial UI */}
        <div ref={storyUIRef} className="nvp-story-ui nvp-layer">
          <div className="nvp-story-text">
            <div ref={sTitleRef} className="nvp-s-title nvp-serif">
              <span>{lang === "hi" ? "चंबल घाटी" : "FROM THE CHAMBAL"}</span>
              <br />
              <span>{lang === "hi" ? "से आपके घर तक" : "VALLEY"}</span>
            </div>
            <div ref={sSubRef} className="nvp-s-sub nvp-script">
              {lang === "hi" ? "आपकी सुबह की रसोई तक" : "to your morning kitchen"}
            </div>
            <p ref={sParaRef} className="nvp-s-para">
              {lang === "hi"
            ? "चंबल घाटी की घास चरने वाली देसी गाय और भैंस का A2 दूध। दही जमाकर, बिलोना विधि से हाथ से मथा गया मक्खन, फिर धीमी आंच पर पकाया गया दानेदार घी। कुछ भी मिलाया नहीं।"
            : "A2 milk from grass-fed desi cows and buffalo in the Chambal valley. Set into curd, hand-churned the bilona way into makkhan, then slow-simmered into rich, danedar ghee. Nothing added."}
            </p>
            <div ref={sRuleRef} className="nvp-s-rule"/>
            <div className="nvp-s-stats">
              <div ref={stat0Ref} className="nvp-stat">
                <div className="n">30 L</div>
                <div className="l">{lang === "hi" ? "दूध, हर लीटर घी में" : "milk in every litre"}</div>
              </div>
              <div ref={stat1Ref} className="nvp-stat">
                <div className="n">A2</div>
                <div className="l">{lang === "hi" ? "गाय और भैंस का दूध" : "cow & buffalo milk"}</div>
              </div>
              <div ref={stat2Ref} className="nvp-stat">
                <div className="n">FSSAI</div>
                <div className="l">{lang === "hi" ? "प्रमाणित" : "certified"}</div>
              </div>
            </div>
            <div ref={sBtnWrapRef} className="nvp-s-btn-wrap">
              <Link href="/products" className="nvp-pill dark">
                {lang === "hi" ? "अभी खरीदें" : "Shop now"}
              </Link>
            </div>
          </div>
        </div>

        {/* Top overlay nav */}
        <div ref={navRef} className="nvp-nav nvp-layer">
          <button type="button" className="l" onClick={() => setLang((prev) => (prev === "en" ? "hi" : "en"))} aria-label="Toggle language">
            {lang === "en" ? "EN / HI" : "HI / EN"}
          </button>
        </div>

        <div ref={hintRef} className="nvp-hint nvp-layer">
          SCROLL
        </div>

      </div>
    </section>);
}
