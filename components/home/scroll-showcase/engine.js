export const FLAVORS = [
    {
        name: "A2 Cow Classic",
        nameHi: "A2 देसी गाय घी",
        title: null,
        desc: "Pure Chambal A2 desi cow ghee, bilona-churned and slow-simmered until golden.",
        descHi: "चंबल की देसी गाय के A2 दूध से बिलोना विधि द्वारा मथा गया शुद्ध सुनहरा घी।",
        glow: "#E8A838",
        ink: "#F5C469",
        ghee: "#EAA628",
        price500: 849,
        price1000: 1599,
    },
    {
        name: "A2 Buffalo Bilona",
        nameHi: "A2 भैंस बिलोना घी",
        title: "A2 BUFFALO",
        desc: "Rich, creamy native buffalo ghee with coarse danedar granules.",
        descHi: "गाढ़ा, मलाईदार और दानेदार A2 भैंस का घी, धीमी आंच पर पकाया गया।",
        glow: "#EDE3CC",
        ink: "#F6EFE0",
        ghee: "#E5D8B8",
        price500: 749,
        price1000: 1399,
    },
    {
        name: "Kesar Saffron",
        nameHi: "केसरिया घी",
        title: "KESAR SAFFRON",
        desc: "Kashmiri saffron threads steeped gently in warm ghee for a floral glow.",
        descHi: "गर्म बिलोना घी में घुले कश्मीरी केसर के रेशे, सुगंधित और सुनहरा।",
        glow: "#E06D2B",
        ink: "#F49D62",
        ghee: "#E47E22",
        price500: 999,
        price1000: 1899,
    },
    {
        name: "Brahmi & Tulsi",
        nameHi: "ब्राह्मी और तुलसी",
        title: "BRAHMI & TULSI",
        desc: "Sacred tulsi and brahmi herbs infused slowly for earthy, herbal depth.",
        descHi: "तुलसी और ब्राह्मी की पत्तियों से धीरे-धीरे पकाया गया औषधीय घी।",
        glow: "#6FA843",
        ink: "#9FD175",
        ghee: "#8EA83B",
        price500: 949,
        price1000: 1799,
    },
    {
        name: "Ashwagandha",
        nameHi: "अश्वगंधा घी",
        title: "ASHWAGANDHA",
        desc: "Ashwagandha root simmered low into bilona ghee, warm and grounding.",
        descHi: "अश्वगंधा की जड़ के साथ धीमी आंच पर पकाया गया शक्तिवर्धक घी।",
        glow: "#9E6234",
        ink: "#CFA074",
        ghee: "#BD7B32",
        price500: 949,
        price1000: 1799,
    },
    {
        name: "Haldi & Pepper",
        nameHi: "हल्दी काली मिर्च",
        title: "HALDI PEPPER",
        desc: "Sun-cured turmeric and cracked black pepper folded into golden ghee.",
        descHi: "देशी हल्दी और काली मिर्च के गुणों से भरपूर शुद्ध बिलोना घी।",
        glow: "#D98A1C",
        ink: "#F2B450",
        ghee: "#E5951A",
        price500: 899,
        price1000: 1699,
    },
];
export const CALLOUTS = [
    { t: "A2 cow & buffalo milk", dot: "after", al: "r", p: [-1.14, -0.5] },
    { t: "Nothing added", dot: "before", al: "l", p: [1.05, -0.78] },
    { t: "Hand-churned, bilona way", dot: "after", al: "r", p: [-1.12, 0.5] },
    { t: "Rich, danedar texture", dot: "before", al: "l", p: [1.13, 0.42] },
    { t: "From the Chambal valley", dot: "before", al: "l", p: [0.5, 1.02] },
];
export const CALLOUTS_M = [
    [-0.48, -1.32],
    [0.52, -1.16],
    [-0.5, 1.2],
    [0.5, 1.36],
    [0, 1.56],
];
export const CHUNK_POS = [
    [-0.86, -0.48, 14],
    [0.86, -0.52, -22],
    [1.02, 0.08, 8],
    [0.76, 0.72, -12],
    [-0.84, 0.64, 18],
];
export const TAU = Math.PI * 2;
export const SPLIT = 0.66;
export const JAR_ASPECT = 0.6;
export const DUR = [1.2, 1.8, 1.6, 0.75, 0.75, 0.75, 0.75, 0.75, 2.0];
/** Duration of the segment starting at state s, for a carousel ending at `last`. */
export const durOf = (s, last) => s <= 0 ? 1.2 : s === 1 ? 1.8 : s === 2 ? 1.6 : s < last ? 0.75 : 2.0;
export const SLOTS = [0, 0.17, 0.29, 0.39, 0.475, 0.55];
export const SLOTS_M = [0, 0.62, 1.05, 1.4, 1.7, 2.0].map((v) => v * 0.55);
export const SCALES = [1, 0.68, 0.64, 0.6, 0.57, 0.54];
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
export const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4);
export const easeInOutCubic = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const easeOutBack = (t, s) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
const hx = (h) => [
    parseInt(h.slice(1, 3), 16),
    parseInt(h.slice(3, 5), 16),
    parseInt(h.slice(5, 7), 16),
];
export const mixHex = (a, b, t) => {
    const A = hx(a);
    const B = hx(b);
    return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], t))).join(",")})`;
};
export const rgba = (h, a) => {
    const c = hx(h);
    return `rgba(${c[0]},${c[1]},${c[2]},${a})`;
};
export const lerpThrough = (arr, v) => {
    const clamped = clamp(v, 0, arr.length - 1);
    const i = Math.min(Math.floor(clamped), arr.length - 2);
    return lerp(arr[i], arr[i + 1], clamped - i);
};
export const rng = (seed) => () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
};
export const mkCanvas = (w, h) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
};
export const lerpPose = (a, b, t) => ({
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    h: lerp(a.h, b.h, t),
    rz: lerp(a.rz, b.rz, t),
});
export function stageColor(T, last = 8) {
    if (T > last + 0.45)
        return "#EAE0CE";
    if (T > 2.35)
        return "#181208";
    if (T > 1)
        return mixHex("#F7F3EA", "#EFE7D6", easeOutCubic(seg(T, 1, 1.15)));
    if (T > 0.45)
        return "#F7F3EA";
    return "#E6DCC8";
}
/* -------------------- Pixel Dissolve -------------------- */
export class DissolveCanvas {
    constructor(cv) {
        this.key = "";
        this.threshKey = "";
        this.cs = 12;
        this.cols = 0;
        this.rows = 0;
        this.rnd = new Float32Array(0);
        this.thresh = new Float32Array(0);
        this.vw = 0;
        this.vh = 0;
        this.cv = cv;
        const ctx = cv.getContext("2d");
        if (!ctx)
            throw new Error("2D context missing");
        this.ctx = ctx;
    }
    resize(vw, vh) {
        this.vw = vw;
        this.vh = vh;
        this.cv.width = vw;
        this.cv.height = vh;
        this.cs = Math.max(9, Math.round(0.012 * vw));
        this.cols = Math.ceil(vw / this.cs);
        this.rows = Math.ceil(vh / this.cs);
        let seed = 7;
        const n = this.cols * this.rows;
        this.rnd = new Float32Array(n);
        this.thresh = new Float32Array(n);
        for (let i = 0; i < n; i++) {
            seed = (seed * 16807) % 2147483647;
            this.rnd[i] = (seed - 1) / 2147483646;
        }
        this.key = "";
        this.threshKey = "";
    }
    draw(p, color, cx, cy, reduced) {
        if (reduced)
            p = p >= 0.5 ? 1 : 0;
        if (p <= 0 || p >= 1) {
            this.cv.style.visibility = "hidden";
            return;
        }
        const cxI = cx | 0;
        const cyI = cy | 0;
        const key = `${p.toFixed(4)}|${color}|${cxI}|${cyI}`;
        if (key === this.key) {
            this.cv.style.visibility = "visible";
            return;
        }
        this.key = key;
        const { ctx, cs, cols, rows, rnd, thresh, vw, vh } = this;
        const tKey = `${cxI}|${cyI}`;
        if (tKey !== this.threshKey) {
            this.threshKey = tKey;
            const maxD = Math.max(1, Math.hypot(cx, cy), Math.hypot(vw - cx, cy), Math.hypot(cx, vh - cy), Math.hypot(vw - cx, vh - cy));
            for (let r = 0; r < rows; r++) {
                const dy = (r + 0.5) * cs - cy;
                const rowOff = r * cols;
                for (let c = 0; c < cols; c++) {
                    const d = Math.hypot((c + 0.5) * cs - cx, dy) / maxD;
                    thresh[rowOff + c] = 0.6 * d + 0.4 * rnd[rowOff + c];
                }
            }
        }
        ctx.clearRect(0, 0, vw, vh);
        ctx.fillStyle = color;
        ctx.beginPath();
        for (let r = 0; r < rows; r++) {
            const rowOff = r * cols;
            const y = r * cs;
            for (let c = 0; c < cols; c++) {
                if (thresh[rowOff + c] < p) {
                    ctx.rect(c * cs, y, cs + 1, cs + 1);
                }
            }
        }
        ctx.fill();
        this.cv.style.visibility = "visible";
    }
}
/* -------------------- Procedural Textures & Sprites -------------------- */
const mkTile = (n, fn) => {
    const c = mkCanvas(n, n);
    const x = c.getContext("2d");
    fn(x, n, rng(n * 7 + 1));
    return c;
};
export function createTiles() {
    const grainTile = mkTile(160, (x, n, r) => {
        const id = x.createImageData(n, n);
        for (let i = 0; i < id.data.length; i += 4) {
            const v = (r() * 255) | 0;
            id.data[i] = id.data[i + 1] = id.data[i + 2] = v;
            id.data[i + 3] = 255;
        }
        x.putImageData(id, 0, 0);
    });
    const clayTile = mkTile(192, (x, n, r) => {
        x.fillStyle = "#fff";
        x.fillRect(0, 0, n, n);
        for (let i = 0; i < 1100; i++) {
            const px = r() * n;
            const py = r() * n;
            const rad = 0.6 + r() * 2.2;
            x.fillStyle = `rgba(${(60 + r() * 50) | 0},${(30 + r() * 25) | 0},10,${0.12 + r() * 0.26})`;
            for (const ox of [-n, 0, n]) {
                for (const oy of [-n, 0, n]) {
                    if (px + ox + rad < 0 || px + ox - rad > n || py + oy + rad < 0 || py + oy - rad > n)
                        continue;
                    x.beginPath();
                    x.arc(px + ox, py + oy, rad, 0, TAU);
                    x.fill();
                }
            }
        }
        for (let i = 0; i < 20; i++) {
            const px = r() * n;
            const py = r() * n;
            const sx = 1 + r();
            const sy = 0.6 + r();
            for (const ox of [-n, 0, n]) {
                for (const oy of [-n, 0, n]) {
                    x.save();
                    x.translate(px + ox, py + oy);
                    x.scale(sx, sy);
                    const g = x.createRadialGradient(0, 0, 0, 0, 0, 28);
                    g.addColorStop(0, "rgba(90,50,25,.16)");
                    g.addColorStop(1, "rgba(90,50,25,0)");
                    x.fillStyle = g;
                    x.beginPath();
                    x.arc(0, 0, 28, 0, TAU);
                    x.fill();
                    x.restore();
                }
            }
        }
    });
    const woodTile = mkTile(256, (x, n, r) => {
        x.fillStyle = "#fff";
        x.fillRect(0, 0, n, n);
        for (let i = 0; i < 170; i++) {
            const y = r() * n;
            const len = 80 + r() * 176;
            const x0 = r() * n;
            x.strokeStyle = `rgba(70,38,12,${0.05 + r() * 0.13})`;
            x.lineWidth = 0.5 + r() * 1.6;
            x.beginPath();
            x.moveTo(x0, y);
            x.bezierCurveTo(x0 + len * 0.3, y + (r() - 0.5) * 3, x0 + len * 0.7, y + (r() - 0.5) * 3, x0 + len, y + (r() - 0.5) * 2);
            x.stroke();
        }
    });
    return { grainTile, clayTile, woodTile };
}
function bokeh(c, W, H, seed, n, cols, a0) {
    const r = rng(seed);
    for (let i = 0; i < n; i++) {
        const x = r() * W;
        const y = r() * H;
        const rad = (0.03 + r() * 0.09) * H;
        const col = cols[(r() * cols.length) | 0];
        const al = a0 * (0.4 + r() * 0.6);
        const g = c.createRadialGradient(x, y, 0, x, y, rad);
        g.addColorStop(0, rgba(col, al));
        g.addColorStop(0.7, rgba(col, al * 0.6));
        g.addColorStop(1, rgba(col, 0));
        c.fillStyle = g;
        c.beginPath();
        c.arc(x, y, rad, 0, TAU);
        c.fill();
    }
}
function planks(c, W, y0, H, seed) {
    const r = rng(seed);
    for (let i = 0; i < 9; i++) {
        const y = y0 + (H - y0) * Math.pow(i / 9, 1.3);
        c.strokeStyle = `rgba(80,45,15,${0.03 + r() * 0.03})`;
        c.lineWidth = 1 + i * 0.25;
        c.beginPath();
        c.moveTo(0, y);
        c.lineTo(W, y);
        c.stroke();
    }
    for (let i = 0; i < 120; i++) {
        const x = r() * W;
        const y = y0 + r() * (H - y0);
        c.strokeStyle = `rgba(80,45,15,${0.025 + r() * 0.04})`;
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + 30 + r() * 80, y + (r() - 0.5) * 2);
        c.stroke();
    }
}
export function makeOrbitSprites() {
    const out = [];
    const S = 256;
    const mk = (fn) => {
        const c = mkCanvas(S, S);
        const x = c.getContext("2d");
        fn(x);
        return c.toDataURL("image/png");
    };
    // 1: Golden ghee droplet
    out.push(mk((x) => {
        x.beginPath();
        x.moveTo(128, 22);
        x.bezierCurveTo(150, 70, 202, 110, 202, 162);
        x.bezierCurveTo(202, 208, 168, 238, 128, 238);
        x.bezierCurveTo(88, 238, 54, 208, 54, 162);
        x.bezierCurveTo(54, 110, 106, 70, 128, 22);
        x.closePath();
        const g = x.createRadialGradient(108, 150, 10, 128, 170, 100);
        g.addColorStop(0, "#ffe08a");
        g.addColorStop(0.5, "#f2a82a");
        g.addColorStop(1, "#a8600a");
        x.fillStyle = g;
        x.fill();
        x.strokeStyle = "rgba(110,55,0,.35)";
        x.lineWidth = 3;
        x.stroke();
        x.fillStyle = "rgba(255,255,240,.75)";
        x.beginPath();
        x.ellipse(98, 150, 12, 34, 0.35, 0, TAU);
        x.fill();
    }));
    // 2: Cultured makkhan swirl
    out.push(mk((x) => {
        x.fillStyle = "rgba(120,90,40,.25)";
        x.beginPath();
        x.ellipse(128, 222, 84, 14, 0, 0, TAU);
        x.fill();
        const tiers = [
            [128, 190, 86, 34],
            [128, 152, 68, 30],
            [128, 118, 50, 26],
            [128, 88, 32, 20],
        ];
        tiers.forEach(([cx, cy, rx, ry]) => {
            const g = x.createLinearGradient(cx - rx, 0, cx + rx, 0);
            g.addColorStop(0, "#e9dcc0");
            g.addColorStop(0.4, "#fffdf6");
            g.addColorStop(1, "#d9c8a4");
            x.fillStyle = g;
            x.beginPath();
            x.ellipse(cx, cy, rx, ry, 0, 0, TAU);
            x.fill();
            x.strokeStyle = "rgba(190,165,120,.55)";
            x.lineWidth = 2;
            x.beginPath();
            x.ellipse(cx, cy, rx, ry, 0, 0.2, Math.PI - 0.2);
            x.stroke();
        });
        x.fillStyle = "#fffdf6";
        x.beginPath();
        x.moveTo(112, 80);
        x.quadraticCurveTo(128, 30, 150, 52);
        x.quadraticCurveTo(138, 62, 144, 80);
        x.closePath();
        x.fill();
        x.strokeStyle = "rgba(190,165,120,.6)";
        x.stroke();
    }));
    // 3: Saffron threads + ghee drop
    out.push(mk((x) => {
        x.lineCap = "round";
        const th = [
            [70, 60, 120, 120, 90, 190],
            [100, 40, 150, 100, 120, 180],
            [140, 50, 170, 110, 150, 175],
            [180, 70, 160, 130, 200, 170],
            [60, 110, 110, 150, 80, 200],
        ];
        th.forEach(([x1, y1, cx, cy, x2, y2]) => {
            x.strokeStyle = "#c8321a";
            x.lineWidth = 4;
            x.beginPath();
            x.moveTo(x1, y1);
            x.quadraticCurveTo(cx, cy, x2, y2);
            x.stroke();
            x.strokeStyle = "#f08a1a";
            x.lineWidth = 8;
            x.beginPath();
            x.moveTo(x1, y1);
            x.lineTo(x1 + (cx - x1) * 0.12, y1 + (cy - y1) * 0.12);
            x.stroke();
        });
        x.beginPath();
        x.moveTo(190, 150);
        x.bezierCurveTo(198, 172, 218, 184, 218, 204);
        x.bezierCurveTo(218, 224, 204, 236, 190, 236);
        x.bezierCurveTo(176, 236, 162, 224, 162, 204);
        x.bezierCurveTo(162, 184, 182, 172, 190, 150);
        x.closePath();
        const g = x.createRadialGradient(180, 206, 4, 190, 212, 40);
        g.addColorStop(0, "#ffe08a");
        g.addColorStop(1, "#d98a10");
        x.fillStyle = g;
        x.fill();
    }));
    // 4: Danedar dollop
    out.push(mk((x) => {
        x.fillStyle = "rgba(120,70,10,.3)";
        x.beginPath();
        x.ellipse(128, 218, 96, 16, 0, 0, TAU);
        x.fill();
        x.save();
        x.beginPath();
        x.moveTo(30, 214);
        x.bezierCurveTo(30, 120, 90, 50, 128, 44);
        x.bezierCurveTo(170, 56, 226, 120, 226, 214);
        x.closePath();
        x.clip();
        const g = x.createRadialGradient(100, 110, 10, 128, 150, 130);
        g.addColorStop(0, "#ffd978");
        g.addColorStop(0.6, "#eaa628");
        g.addColorStop(1, "#a8660c");
        x.fillStyle = g;
        x.fillRect(0, 0, S, S);
        const r = rng(17);
        for (let i = 0; i < 140; i++) {
            const gx = 30 + r() * 196;
            const gy = 50 + r() * 170;
            const gr = 2 + r() * 5;
            x.fillStyle = r() > 0.5 ? "rgba(255,235,150,.65)" : "rgba(150,85,10,.45)";
            x.beginPath();
            x.arc(gx, gy, gr, 0, TAU);
            x.fill();
        }
        x.restore();
        x.fillStyle = "rgba(255,255,235,.5)";
        x.beginPath();
        x.ellipse(98, 96, 12, 22, 0.5, 0, TAU);
        x.fill();
    }));
    // 5: Golden butter curl
    out.push(mk((x) => {
        x.lineCap = "round";
        x.lineJoin = "round";
        const path = () => {
            x.beginPath();
            x.moveTo(40, 190);
            x.bezierCurveTo(60, 70, 190, 40, 205, 120);
            x.bezierCurveTo(215, 190, 120, 200, 118, 140);
            x.bezierCurveTo(116, 100, 160, 100, 164, 128);
        };
        x.strokeStyle = "rgba(160,125,70,.6)";
        x.lineWidth = 34;
        path();
        x.stroke();
        const g = x.createLinearGradient(0, 40, 0, 210);
        g.addColorStop(0, "#fff6dc");
        g.addColorStop(1, "#f0c872");
        x.strokeStyle = g;
        x.lineWidth = 28;
        path();
        x.stroke();
        x.strokeStyle = "rgba(255,255,255,.6)";
        x.lineWidth = 6;
        x.beginPath();
        x.moveTo(52, 150);
        x.bezierCurveTo(70, 90, 140, 62, 178, 80);
        x.stroke();
    }));
    return out;
}
/* -------------------- Story Canvas Scene -------------------- */
export function makeStoryBackground() {
    const c = mkCanvas(960, 540);
    const x = c.getContext("2d");
    let g = x.createLinearGradient(0, 0, 0, 540);
    g.addColorStop(0, "#F2E9D6");
    g.addColorStop(1, "#DCC9A4");
    x.fillStyle = g;
    x.fillRect(0, 0, 960, 540);
    x.save();
    x.globalAlpha = 0.35;
    x.scale(0.5, 0.5);
    planks(x, 1920, 240, 1080, 14);
    x.restore();
    g = x.createRadialGradient(330, 250, 0, 330, 250, 460);
    g.addColorStop(0, "rgba(255,214,140,.55)");
    g.addColorStop(1, "rgba(255,214,140,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 960, 540);
    bokeh(x, 960, 540, 41, 14, ["#fff6dc", "#ffe3a8", "#f6d49a"], 0.28);
    return c;
}
export function drawStoryFrame(c, w, h, t, bgS, clayTile, grainTile, gheeTex) {
    if (!w || !h)
        return;
    const s = Math.max(w / 1920, h / 1080);
    c.setTransform(s, 0, 0, s, -(1920 * s - w) * 0.3, (h - 1080 * s) / 2);
    c.drawImage(bgS, 0, 0, 1920, 1080);
    const ph = (t % 6) / 6;
    const pool = easeOutCubic(seg(ph, 0, 0.8));
    const poolA = 1 - seg(ph, 0.9, 1);
    const GX = -420;
    const GY = 140;
    const GS = 0.7;
    const BX = GS * 1075 + GX;
    const BY = GS * 345 + GY;
    c.save();
    c.translate(GX, GY);
    c.scale(GS, GS);
    // Wooden board & warm phulka/toast
    c.fillStyle = "rgba(70,40,10,.28)";
    c.beginPath();
    c.ellipse(1190, 1010, 470, 56, 0, 0, TAU);
    c.fill();
    let g = c.createRadialGradient(1150, 700, 80, 1190, 720, 470);
    g.addColorStop(0, "#c99a63");
    g.addColorStop(1, "#9c6d38");
    c.fillStyle = g;
    c.beginPath();
    c.ellipse(1190, 760, 470, 330, 0, 0, TAU);
    c.fill();
    g = c.createRadialGradient(1170, 650, 40, 1190, 690, 340);
    g.addColorStop(0, "#f2c985");
    g.addColorStop(0.6, "#dca054");
    g.addColorStop(1, "#a8662a");
    c.fillStyle = g;
    c.beginPath();
    c.ellipse(1190, 700, 360, 250, 0, 0, TAU);
    c.fill();
    const r = rng(5);
    for (let i = 0; i < 16; i++) {
        c.fillStyle = `rgba(110,52,8,${0.18 + r() * 0.25})`;
        c.beginPath();
        c.ellipse(1190 + (r() - 0.5) * 560, 700 + (r() - 0.5) * 360, 14 + r() * 40, 8 + r() * 24, r() * 3, 0, TAU);
        c.fill();
    }
    for (let i = 0; i < 160; i++) {
        c.fillStyle = `rgba(255,236,190,${0.15 + r() * 0.3})`;
        c.fillRect(1190 + (r() - 0.5) * 640, 700 + (r() - 0.5) * 420, 2, 2);
    }
    c.save();
    c.beginPath();
    c.ellipse(1190, 700, 360, 250, 0, 0, TAU);
    c.clip();
    c.globalCompositeOperation = "multiply";
    c.globalAlpha = 0.45;
    const clayPat = c.createPattern(clayTile, "repeat");
    if (clayPat) {
        c.fillStyle = clayPat;
        c.fillRect(800, 440, 780, 520);
    }
    c.restore();
    c.strokeStyle = "rgba(90,45,10,.5)";
    c.lineWidth = 10;
    c.beginPath();
    c.ellipse(1190, 700, 360, 250, 0, 0, TAU);
    c.stroke();
    // Golden ghee pool
    const R = 40 + 190 * pool;
    c.save();
    c.globalAlpha = poolA;
    g = c.createRadialGradient(1180, 650, 8, 1190, 670, R);
    g.addColorStop(0, "rgba(255,224,120,.98)");
    g.addColorStop(0.7, "rgba(240,165,30,.92)");
    g.addColorStop(1, "rgba(220,130,10,0)");
    c.fillStyle = g;
    c.beginPath();
    c.ellipse(1190, 670, R, R * 0.72, 0, 0, TAU);
    c.fill();
    if (gheeTex) {
        c.save();
        c.beginPath();
        c.ellipse(1190, 670, R, R * 0.72, 0, 0, TAU);
        c.clip();
        c.globalCompositeOperation = "soft-light";
        c.globalAlpha = 0.7 * poolA;
        c.drawImage(gheeTex, 1190 - R, 670 - R * 0.72, 2 * R, R * 1.44);
        c.restore();
    }
    c.strokeStyle = "rgba(255,245,200,.55)";
    c.lineWidth = 3;
    c.beginPath();
    c.ellipse(1190, 670, R * 0.96, R * 0.69, 0, Math.PI * 1.05, Math.PI * 1.7);
    c.stroke();
    for (let i = 0; i < 14; i++) {
        const a = Math.pow(Math.max(0, Math.sin(t * 2.2 + i * 1.7)), 6);
        if (a < 0.05)
            continue;
        const sx = 1190 + Math.cos(i * 2.4) * R * 0.6;
        const sy = 670 + Math.sin(i * 1.9) * R * 0.38;
        c.strokeStyle = `rgba(255,255,235,${a})`;
        c.lineWidth = 2.5;
        c.beginPath();
        c.moveTo(sx - 14, sy);
        c.lineTo(sx + 14, sy);
        c.moveTo(sx, sy - 14);
        c.lineTo(sx, sy + 14);
        c.stroke();
    }
    c.restore();
    for (let k = 0; k < 3; k++) {
        const rp = (t * 0.9 + k / 3) % 1;
        c.strokeStyle = `rgba(255,236,160,${(1 - rp) * 0.6})`;
        c.lineWidth = 3;
        c.beginPath();
        c.ellipse(1190, 660, 14 + 70 * rp, (14 + 70 * rp) * 0.3, 0, 0, TAU);
        c.stroke();
    }
    // Steam wisps
    for (let k = 0; k < 5; k++) {
        const p2 = (t * 0.1 + k * 0.2) % 1;
        const sx = 980 + k * 95 + Math.sin(t * 0.8 + k) * 24;
        const sy = 740 - p2 * 460;
        const sr = 50 + p2 * 90;
        const sa = 0.11 * Math.sin(p2 * Math.PI);
        const sg = c.createRadialGradient(sx, sy, 0, sx, sy, sr);
        sg.addColorStop(0, `rgba(255,250,235,${sa})`);
        sg.addColorStop(1, "rgba(255,250,235,0)");
        c.fillStyle = sg;
        c.beginPath();
        c.arc(sx, sy, sr, 0, TAU);
        c.fill();
    }
    // Drizzle stream
    const sx0 = 1124;
    const sy0 = 392;
    const sx1 = 1190;
    const sy1 = 655;
    const wv = 9 + 3 * Math.sin(t * 5);
    g = c.createLinearGradient(0, sy0, 0, sy1);
    g.addColorStop(0, "#ffd56a");
    g.addColorStop(1, "#e8981a");
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(sx0 - wv, sy0);
    for (let i = 0; i <= 20; i++) {
        const q = i / 20;
        c.lineTo(lerp(sx0, sx1, q * q) - wv * lerp(1, 0.5, q) + Math.sin(t * 7 + q * 9) * 1.5, lerp(sy0, sy1, q));
    }
    for (let i = 20; i >= 0; i--) {
        const q = i / 20;
        c.lineTo(lerp(sx0, sx1, q * q) + wv * lerp(1, 0.5, q) + Math.sin(t * 7 + q * 9) * 1.5, lerp(sy0, sy1, q));
    }
    c.closePath();
    c.fill();
    c.fillStyle = "rgba(255,248,210,.75)";
    c.fillRect(sx0 - 2, sy0 + 6, 3, 90);
    // Brass spoon bowl
    c.translate(1075, 345);
    c.rotate(0.42);
    g = c.createRadialGradient(-6, -10, 10, 0, 0, 110);
    g.addColorStop(0, "#f6e2a0");
    g.addColorStop(0.6, "#c99a38");
    g.addColorStop(1, "#6f4a10");
    c.fillStyle = g;
    c.beginPath();
    c.ellipse(0, 0, 104, 64, 0, 0, TAU);
    c.fill();
    g = c.createRadialGradient(-10, -4, 4, 0, 0, 80);
    g.addColorStop(0, "#ffe08a");
    g.addColorStop(1, "#e8981a");
    c.fillStyle = g;
    c.beginPath();
    c.ellipse(4, 0, 84, 46, 0, 0, TAU);
    c.fill();
    c.restore();
    // Spoon handle + hand
    const hxPos = 60;
    const hyPos = 70;
    const ang = Math.atan2(BY - hyPos, BX - hxPos) + Math.sin((t * TAU) / 6) * 0.01;
    const len = Math.hypot(BX - hxPos, BY - hyPos);
    c.save();
    c.translate(hxPos, hyPos);
    c.rotate(ang);
    g = c.createLinearGradient(0, -14, 0, 14);
    g.addColorStop(0, "#f3d98a");
    g.addColorStop(0.5, "#c99a38");
    g.addColorStop(1, "#7c5516");
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, -12);
    c.lineTo(len - 80, -14);
    c.lineTo(len - 80, 14);
    c.lineTo(0, 12);
    c.closePath();
    c.fill();
    c.fillStyle = "#e4d6bd";
    c.fillRect(-300, -120, 330, 240);
    g = c.createLinearGradient(0, -80, 0, 90);
    g.addColorStop(0, "#dca983");
    g.addColorStop(1, "#ad7650");
    c.fillStyle = g;
    c.beginPath();
    c.ellipse(120, 0, 130, 76, 0, 0, TAU);
    c.fill();
    c.lineCap = "round";
    c.lineWidth = 44;
    c.strokeStyle = "#c99068";
    for (let i = 0; i < 4; i++) {
        c.beginPath();
        c.moveTo(210 + i * 58, -64);
        c.quadraticCurveTo(250 + i * 58, 0, 205 + i * 58, 58);
        c.stroke();
    }
    c.strokeStyle = "#dca983";
    c.lineWidth = 50;
    c.beginPath();
    c.moveTo(90, -50);
    c.quadraticCurveTo(250, -92, 330, -56);
    c.stroke();
    c.restore();
    const vg = c.createRadialGradient(960, 540, 500, 960, 540, 1250);
    vg.addColorStop(0, "rgba(120,80,30,0)");
    vg.addColorStop(1, "rgba(120,80,30,.14)");
    c.fillStyle = vg;
    c.fillRect(0, 0, 1920, 1080);
    // Subtle grain
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = "overlay";
    c.globalAlpha = 0.07;
    c.translate((Math.random() * 160) | 0, (Math.random() * 160) | 0);
    const grainPat = c.createPattern(grainTile, "repeat");
    if (grainPat) {
        c.fillStyle = grainPat;
        c.fillRect(-160, -160, w + 320, h + 320);
    }
    c.restore();
}
/* -------------------- GLB jar: product photo calibration -------------------- */
// /navprana-showcase/jar-photo.jpg (1920×1920, white background)
export const NP_PHOTO = {
    w: 1920,
    top: 215, // lid top
    bot: 1668, // jar bottom
    cx: 960.5,
    labelTop: 648,
    labelBot: 1457,
    titleRect: [704, 896, 556, 92], // "COW GHEE"
    titleBaseline: 980,
    badge: [1336, 936, 82], // "MADE WITH 100% A2 DESI COW MILK" (cx, cy, r)
    sizeRect: [906, 1384, 100, 34], // "500ml"
    sizeBaseline: 1414,
    ink: "#9b6210",
};
/** Normalised mesh height (y −0.5…0.5) above which triangles belong to the lid. */
export const NP_LID_Y = 0.385;
/** Paints the variant's label text and ghee colour onto a copy of the photo. */
function paintVariant(img, v) {
    const P = NP_PHOTO;
    const SC = img.naturalWidth / P.w;
    const W = img.naturalWidth;
    const H = img.naturalHeight;
    const cv = mkCanvas(W, H);
    const cx = cv.getContext("2d", { willReadFrequently: true });
    cx.drawImage(img, 0, 0);
    const px = (x, y) => cx.getImageData(Math.round(x * SC), Math.round(y * SC), 1, 1).data;
    const paper = (x0, x1, y) => {
        const a = px(x0, y);
        const b = px(x1, y);
        const g = cx.createLinearGradient(x0 * SC, 0, x1 * SC, 0);
        g.addColorStop(0, `rgb(${a[0]},${a[1]},${a[2]})`);
        g.addColorStop(1, `rgb(${b[0]},${b[1]},${b[2]})`);
        return g;
    };
    const fitText = (text, weight, maxW, start) => {
        let fs = start * SC;
        for (; fs > 10 * SC; fs -= 1) {
            cx.font = `${weight} ${fs}px ${v.fontFamily}`;
            if (cx.measureText(text).width <= maxW * SC)
                break;
        }
    };
    cx.textAlign = "center";
    cx.textBaseline = "alphabetic";
    if (v.buffalo) {
        // Buffalo ghee is pale cream: recolour the ghee outside the label
        const id = cx.getImageData(0, 0, W, H);
        const d = id.data;
        const lab0 = Math.round((P.labelTop - 4) * SC);
        const lab1 = Math.round((P.labelBot + 4) * SC);
        const glassTop = Math.round(470 * SC);
        const T = [242, 232, 204];
        const lref = 182;
        for (let y = glassTop; y < H; y++) {
            if (y >= lab0 && y <= lab1)
                continue;
            for (let x = 0; x < W; x++) {
                const k = (y * W + x) * 4;
                const r = d[k];
                const g = d[k + 1];
                const b = d[k + 2];
                const mx = Math.max(r, g, b);
                const mn = Math.min(r, g, b);
                if (mx < 40 || r < b)
                    continue;
                const m = clamp(((mx - mn) / mx - 0.3) / 0.25);
                if (m <= 0)
                    continue;
                const f = Math.min(1.12, (0.299 * r + 0.587 * g + 0.114 * b) / lref);
                d[k] = r + (Math.min(255, T[0] * f) - r) * m;
                d[k + 1] = g + (Math.min(255, T[1] * f) - g) * m;
                d[k + 2] = b + (Math.min(255, T[2] * f) - b) * m;
            }
        }
        cx.putImageData(id, 0, 0);
        const [tx, ty, tw, th] = P.titleRect;
        cx.fillStyle = paper(tx - 6, tx + tw + 6, ty + th / 2);
        cx.fillRect(tx * SC, ty * SC, tw * SC, th * SC);
        fitText("BUFFALO GHEE", 600, tw - 10, 104);
        cx.fillStyle = P.ink;
        cx.fillText("BUFFALO GHEE", (P.cx) * SC, P.titleBaseline * SC);
        const [bx, by, br] = P.badge;
        cx.save();
        cx.beginPath();
        cx.arc(bx * SC, by * SC, br * SC, 0, TAU);
        cx.fillStyle = paper(bx - br - 8, bx + br + 8, by);
        cx.fill();
        cx.fillStyle = "#4a3523";
        const lines = ["MADE WITH", "100% A2", "BUFFALO", "MILK"];
        lines.forEach((t, i) => {
            fitText(t, 600, br * 1.55, 26);
            cx.fillText(t, bx * SC, (by - 30 + i * 24) * SC);
        });
        cx.restore();
    }
    if (v.oneLitre) {
        const [sx, sy, sw, sh] = P.sizeRect;
        cx.fillStyle = paper(sx - 3, sx + sw + 3, sy + sh / 2);
        cx.fillRect(sx * SC, sy * SC, sw * SC, sh * SC);
        fitText("1 Ltr", 700, sw - 10, 34);
        cx.fillStyle = "#3b2a1c";
        cx.fillText("1 Ltr", (sx + sw / 2) * SC, P.sizeBaseline * SC);
    }
    return cv;
}
/**
 * Unwraps the (variant-painted) product photo into a cylindrical texture for the
 * GLB jar: u = angle around the axis (front at u = .5), v = height (top row = lid top).
 * The front ±64° comes from the photo and is repeated on the back; between the
 * two labels each row keeps its own paper/ghee colour.
 */
export function buildJarTexture(img, v) {
    const P = NP_PHOTO;
    const src = paintVariant(img, v);
    const SC = img.naturalWidth / P.w;
    const W = src.width;
    const H = src.height;
    const d = src.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, W, H).data;
    // silhouette half-width per source row (white background)
    const half = new Float32Array(H);
    for (let y = 0; y < H; y++) {
        let a = -1;
        let b = -1;
        for (let x = 0; x < W; x++) {
            const k = (y * W + x) * 4;
            if (Math.min(d[k], d[k + 1], d[k + 2]) <= 246) {
                a = x;
                break;
            }
        }
        for (let x = W - 1; x >= 0; x--) {
            const k = (y * W + x) * 4;
            if (Math.min(d[k], d[k + 1], d[k + 2]) <= 246) {
                b = x;
                break;
            }
        }
        half[y] = a >= 0 ? (b - a) / 2 : 0;
    }
    const TW = v.tw || 2560; // texture width; callers on the page pass a smaller one
    const y0 = P.top * SC;
    const y1 = P.bot * SC;
    const TH = Math.round(y1 - y0);
    const out = mkCanvas(TW, TH);
    const oc = out.getContext("2d");
    const od = oc.createImageData(TW, TH);
    const o = od.data;
    const cxp = P.cx * SC;
    const lim = (64 * Math.PI) / 180;
    const fade = (14 * Math.PI) / 180;
    for (let v2 = 0; v2 < TH; v2++) {
        const sy = Math.min(H - 1, Math.round(y0 + v2));
        // smoothed radius for this row
        let hw = 0;
        let n = 0;
        for (let q = -3; q <= 3; q++) {
            const yy = clamp(sy + q, 0, H - 1);
            if (half[yy] > 0) {
                hw += half[yy];
                n++;
            }
        }
        hw = n ? (hw / n) * 0.985 : 0;
        // back colour: median of the row's central band
        const rr = [];
        const gg = [];
        const bb = [];
        for (let x = Math.round(cxp - hw * 0.5); x <= cxp + hw * 0.5; x += 4) {
            const k = (sy * W + x) * 4;
            rr.push(d[k]);
            gg.push(d[k + 1]);
            bb.push(d[k + 2]);
        }
        const med = (a) => {
            a.sort((p, q) => p - q);
            return a[a.length >> 1] ?? 200;
        };
        const K = [med(rr), med(gg), med(bb)];
        for (let u = 0; u < TW; u++) {
            const th = ((u + 0.5) / TW - 0.5) * TAU;
            // The same label is printed on the back of the jar: for the far half,
            // sample the photo at the angle measured from the back instead.
            const tth = Math.abs(th) > Math.PI / 2 ? (th > 0 ? th - Math.PI : th + Math.PI) : th;
            const ath = Math.abs(tth);
            const k = (v2 * TW + u) * 4;
            let R = K[0];
            let G = K[1];
            let B = K[2];
            if (ath <= lim && hw > 0) {
                const fx = clamp(cxp + Math.sin(tth) * hw, 0, W - 2);
                const x0 = fx | 0;
                const t = fx - x0;
                const s0 = (sy * W + x0) * 4;
                const al = ath > lim - fade ? (lim - ath) / fade : 1;
                for (let c = 0; c < 3; c++) {
                    const sv = d[s0 + c] * (1 - t) + d[s0 + 4 + c] * t;
                    const kc = c === 0 ? R : c === 1 ? G : B;
                    const val = kc + (sv - kc) * al;
                    if (c === 0)
                        R = val;
                    else if (c === 1)
                        G = val;
                    else
                        B = val;
                }
            }
            o[k] = R;
            o[k + 1] = G;
            o[k + 2] = B;
            o[k + 3] = 255;
        }
    }
    oc.putImageData(od, 0, 0);
    return out;
}
/* -------------------- 3D Label & Ghee Bump Builder -------------------- */
// Calibration of /navprana/jar-pure.jpg ("Pure Natural Ghee" jar, 1792×2400).
// All values are source pixels; they are rescaled if the image is resized.
export const JAR_PHOTO = {
    w: 1792,
    cx: 891, // jar axis
    r: 536, // label radius
    labelTop: 876,
    labelBot: 1726,
    paperRows: [896, 926], // plain paper just under the label top
    gheeRect: [431, 1760, 920, 190], // ghee below the label
    titleRect: [598, 1160, 600, 106], // the "NATURAL" line
    titleBaseline: 1252,
    titleColor: "#7a5f3a",
};
/** Cut-out of the same photo with alpha (/navprana/jar-cut.webp). */
export const JAR_CUT = {
    w: 1132,
    h: 2029,
    ox: 330, // offset of the cut-out inside the source photo
    oy: 172,
    lidSplit: 250, // rows above this are the lid
};
/**
 * Builds the jar sprite for one flavour from the photo cut-out: recolours the
 * ghee (skipping lid and label) and swaps the middle label line for the title.
 */
export function buildJarSprite(img, title, ghee) {
    const C = JAR_CUT;
    const J = JAR_PHOTO;
    const SC = img.naturalWidth / C.w;
    const W = img.naturalWidth;
    const H = img.naturalHeight;
    const cv = mkCanvas(W, H);
    const cx = cv.getContext("2d", { willReadFrequently: true });
    cx.drawImage(img, 0, 0);
    if (ghee) {
        const t = parseInt(ghee.slice(1), 16);
        const tr = (t >> 16) & 255;
        const tg = (t >> 8) & 255;
        const tb = t & 255;
        const tl = 0.299 * tr + 0.587 * tg + 0.114 * tb;
        const id = cx.getImageData(0, 0, W, H);
        const d = id.data;
        const lidEnd = Math.round((C.lidSplit + 8) * SC);
        const lab0 = Math.round((J.labelTop - C.oy - 6) * SC);
        const lab1 = Math.round((J.labelBot - C.oy + 6) * SC);
        for (let y = lidEnd; y < H; y++) {
            if (y >= lab0 && y <= lab1)
                continue;
            for (let x = 0; x < W; x++) {
                const k = (y * W + x) * 4;
                if (d[k + 3] < 200)
                    continue;
                const r = d[k];
                const g = d[k + 1];
                const b = d[k + 2];
                const mx = Math.max(r, g, b);
                const mn = Math.min(r, g, b);
                if (mx < 40 || r < b)
                    continue;
                const sat = (mx - mn) / mx;
                const m = clamp((sat - 0.3) / 0.25); // how "ghee" this pixel is
                if (m <= 0)
                    continue;
                const l = 0.299 * r + 0.587 * g + 0.114 * b;
                const f = (l / Math.max(tl, 1)) * 0.92;
                d[k] = r + (Math.min(255, tr * f) - r) * m;
                d[k + 1] = g + (Math.min(255, tg * f) - g) * m;
                d[k + 2] = b + (Math.min(255, tb * f) - b) * m;
            }
        }
        cx.putImageData(id, 0, 0);
    }
    if (title) {
        const [rx, ry, rw, rh] = J.titleRect;
        const tx = rx - C.ox;
        const ty = ry - C.oy;
        const px = (x, y) => cx.getImageData(Math.round(x * SC), Math.round(y * SC), 1, 1).data;
        const a = px(tx - 4, ty + rh / 2);
        const b = px(tx + rw + 4, ty + rh / 2);
        const g = cx.createLinearGradient(tx * SC, 0, (tx + rw) * SC, 0);
        g.addColorStop(0, `rgb(${a[0]},${a[1]},${a[2]})`);
        g.addColorStop(1, `rgb(${b[0]},${b[1]},${b[2]})`);
        cx.fillStyle = g;
        cx.fillRect(tx * SC, ty * SC, rw * SC, rh * SC);
        const interFont = getComputedStyle(document.documentElement).getPropertyValue("--font-inter").trim();
        const fam = `${interFont ? interFont + ", " : ""}"Inter", system-ui, sans-serif`;
        cx.textAlign = "center";
        cx.textBaseline = "alphabetic";
        let fs = 118 * SC;
        for (; fs > 28 * SC; fs -= 1) {
            cx.font = `600 ${fs}px ${fam}`;
            if (cx.measureText(title).width <= (rw - 16) * SC)
                break;
        }
        cx.fillStyle = J.titleColor;
        cx.fillText(title, (J.cx - C.ox) * SC, (J.titleBaseline - C.oy) * SC);
    }
    return cv;
}
/** Label band height in jar units, keeping the photo label's aspect ratio. */
export const LABEL_RC = 1.012 * 0.3;
export const LABEL_H = ((JAR_PHOTO.labelBot - JAR_PHOTO.labelTop) / (2 * JAR_PHOTO.r)) * 2 * LABEL_RC;
export function buildGheeTextureFromPhoto(photo) {
    const SC = photo.naturalWidth / JAR_PHOTO.w;
    const [gx0, gy0, gw, gh] = JAR_PHOTO.gheeRect;
    const gheeTex = mkCanvas(256, 96);
    const gx = gheeTex.getContext("2d", { willReadFrequently: true });
    gx.drawImage(photo, gx0 * SC, gy0 * SC, gw * SC, gh * SC, 0, 0, 256, 96);
    const id = gx.getImageData(0, 0, 256, 96);
    const d = id.data;
    const colM = new Float32Array(256);
    for (let xx = 0; xx < 256; xx++) {
        let cs = 0;
        for (let yy = 0; yy < 96; yy++) {
            const k = (yy * 256 + xx) * 4;
            cs += 0.299 * d[k] + 0.587 * d[k + 1] + 0.114 * d[k + 2];
        }
        colM[xx] = cs / 96;
    }
    const gheeGray = mkCanvas(256, 96);
    const gg = gheeGray.getContext("2d");
    const od = gg.createImageData(256, 96);
    for (let i = 0; i < d.length; i += 4) {
        const l = clamp(((0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) /
            Math.max(colM[(i >> 2) & 255], 1)) *
            0.9 *
            255, 0, 255);
        od.data[i] = od.data[i + 1] = od.data[i + 2] = l;
        od.data[i + 3] = 255;
    }
    gg.putImageData(od, 0, 0);
    return { gheeTex, gheeGray };
}
export function buildUnwrappedLabelCanvas(srcImg, title) {
    const J = JAR_PHOTO;
    const SC = srcImg.naturalWidth / J.w;
    const W = srcImg.naturalWidth;
    const H = srcImg.naturalHeight;
    const cv = mkCanvas(W, H);
    const cx = cv.getContext("2d", { willReadFrequently: true });
    cx.drawImage(srcImg, 0, 0);
    if (title) {
        // Paint over the middle line of the label and set the flavour name there
        const [tx, ty, tw, th] = J.titleRect;
        const px = (x, y) => cx.getImageData(Math.round(x * SC), Math.round(y * SC), 1, 1).data;
        const a = px(tx - 4, ty + th / 2);
        const b = px(tx + tw + 4, ty + th / 2);
        const g = cx.createLinearGradient(tx * SC, 0, (tx + tw) * SC, 0);
        g.addColorStop(0, `rgb(${a[0]},${a[1]},${a[2]})`);
        g.addColorStop(1, `rgb(${b[0]},${b[1]},${b[2]})`);
        cx.fillStyle = g;
        cx.fillRect(tx * SC, ty * SC, tw * SC, th * SC);
        // next/font renames the family, so read the real name from its CSS variable
        const interFont = getComputedStyle(document.documentElement).getPropertyValue("--font-inter").trim();
        const fam = `${interFont ? interFont + ", " : ""}"Inter", system-ui, sans-serif`;
        cx.textAlign = "center";
        cx.textBaseline = "alphabetic";
        // Match the cap height of the original "NATURAL" line, shrinking to fit
        let fs = 118 * SC;
        for (; fs > 28 * SC; fs -= 1) {
            cx.font = `600 ${fs}px ${fam}`;
            if (cx.measureText(title).width <= (tw - 16) * SC)
                break;
        }
        cx.fillStyle = J.titleColor;
        cx.fillText(title, J.cx * SC, J.titleBaseline * SC);
    }
    const d = cx.getImageData(0, 0, W, H).data;
    const cx0 = J.cx * SC;
    const r = J.r * SC;
    const yS0 = J.labelTop * SC;
    const yS1 = J.labelBot * SC;
    const kr = [];
    const kg = [];
    const kb = [];
    for (let y = Math.round(J.paperRows[0] * SC); y <= J.paperRows[1] * SC; y += 2) {
        for (let x = Math.round(cx0 - 0.84 * r); x <= cx0 + 0.84 * r; x += 3) {
            const k = (y * W + x) * 4;
            kr.push(d[k]);
            kg.push(d[k + 1]);
            kb.push(d[k + 2]);
        }
    }
    const med = (arr) => {
        arr.sort((p, q) => p - q);
        return arr[arr.length >> 1] ?? 240;
    };
    const K = [med(kr), med(kg), med(kb)];
    const Rc = LABEL_RC;
    const labelH = LABEL_H;
    const TW = 2048;
    const TH = Math.round((TW * labelH) / (TAU * Rc));
    const out = mkCanvas(TW, TH);
    const oc = out.getContext("2d", { willReadFrequently: true });
    const od = oc.createImageData(TW, TH);
    const o = od.data;
    const lim = (74 * Math.PI) / 180;
    const fade = (10 * Math.PI) / 180;
    const S = [0, 0, 0];
    const samp = (x, y) => {
        const cxC = clamp(x, 0, W - 1.001);
        const cyC = clamp(y, 0, H - 1.001);
        const x0 = cxC | 0;
        const y0 = cyC | 0;
        const fx = cxC - x0;
        const fy = cyC - y0;
        const k = (y0 * W + x0) * 4;
        const j = k + W * 4;
        for (let c = 0; c < 3; c++) {
            S[c] =
                (d[k + c] * (1 - fx) + d[k + 4 + c] * fx) * (1 - fy) +
                    (d[j + c] * (1 - fx) + d[j + 4 + c] * fx) * fy;
        }
    };
    for (let v = 0; v < TH; v++) {
        const sy = yS0 + ((v + 0.5) / TH) * (yS1 - yS0);
        for (let u = 0; u < TW; u++) {
            const th = ((u + 0.5) / TW - 0.5) * TAU;
            const ath = Math.abs(th);
            const k = (v * TW + u) * 4;
            let R = K[0];
            let G = K[1];
            let B = K[2];
            if (ath <= lim) {
                samp(cx0 + Math.sin(th) * r, sy);
                const al = ath > lim - fade ? (lim - ath) / fade : 1;
                R = K[0] + (S[0] - K[0]) * al;
                G = K[1] + (S[1] - K[1]) * al;
                B = K[2] + (S[2] - K[2]) * al;
            }
            o[k] = R;
            o[k + 1] = G;
            o[k + 2] = B;
            o[k + 3] = 255;
        }
    }
    // Flatten studio shading across columns
    const u0 = Math.ceil((0.5 - lim / TAU) * TW);
    const u1 = Math.floor((0.5 + lim / TAU) * TW);
    const lblH = J.labelBot - J.labelTop;
    const v0 = Math.floor(((J.paperRows[0] - J.labelTop) / lblH) * TH);
    const v1 = Math.max(v0 + 2, Math.floor(((J.paperRows[1] - J.labelTop) / lblH) * TH));
    let prof = new Float32Array(TW);
    for (let u = u0; u <= u1; u++) {
        let s = 0;
        for (let v = v0; v < v1; v++) {
            const k = (v * TW + u) * 4;
            s += 0.299 * o[k] + 0.587 * o[k + 1] + 0.114 * o[k + 2];
        }
        prof[u] = s / (v1 - v0);
    }
    for (let pass = 0; pass < 3; pass++) {
        const np = new Float32Array(TW);
        for (let u = u0; u <= u1; u++) {
            let s = 0;
            let cnt = 0;
            for (let q = -20; q <= 20; q++) {
                const w = u + q;
                if (w >= u0 && w <= u1) {
                    s += prof[w];
                    cnt++;
                }
            }
            np[u] = s / Math.max(cnt, 1);
        }
        prof = np;
    }
    let pmax = 0;
    for (let u = u0; u <= u1; u++)
        pmax = Math.max(pmax, prof[u]);
    for (let u = u0; u <= u1; u++) {
        const f = clamp(pmax / Math.max(prof[u], 1), 1, 1.7);
        if (f <= 1.001)
            continue;
        for (let v = 0; v < TH; v++) {
            const k = (v * TW + u) * 4;
            o[k] = Math.min(255, o[k] * f);
            o[k + 1] = Math.min(255, o[k + 1] * f);
            o[k + 2] = Math.min(255, o[k + 2] * f);
        }
    }
    oc.putImageData(od, 0, 0);
    return { canvas: out, labelH, Rc };
}
