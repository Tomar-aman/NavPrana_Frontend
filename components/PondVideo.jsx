"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Banner video with a pond on top of it.
 *
 * The clip is drawn through a small WebGL shader that bends the picture with
 * expanding water rings. Rings are born where the pointer moves or taps, and
 * now and then a drop falls on its own so the surface is never dead. Each ring
 * is a damped wave packet computed analytically in the fragment shader (no
 * simulation buffers), plus a soft highlight on the crests.
 *
 * - Plays only while `active` (its slide is showing) and on screen.
 * - Reduced motion: shows the poster, no playback, no ripples.
 * - No WebGL: the plain <video> is shown instead.
 * - Pointer events are read from the nearest [data-pond-host] ancestor, because
 *   the banner has a link laid over everything that would swallow them here.
 */
const MAX_RIPPLES = 10;

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAG = `
precision mediump float;
varying vec2 vUv;
uniform sampler2D uVid;
uniform vec2 uRes;
uniform vec2 uCover;       // uv scale that makes the video cover the canvas
uniform float uTime;
uniform vec3 uRip[${MAX_RIPPLES}]; // x, y (uv, y up), age in seconds (<0 = unused)

void main() {
  vec2 asp = vec2(uRes.x / uRes.y, 1.0);
  vec2 uv = vUv;

  // faint, always-on surface shimmer
  vec2 offs = 0.0007 * vec2(sin(uv.y * 38.0 + uTime * 1.3), cos(uv.x * 31.0 + uTime * 1.1));
  float h = 0.0;

  for (int i = 0; i < ${MAX_RIPPLES}; i++) {
    float age = uRip[i].z;
    if (age < 0.0) continue;
    vec2 d = (uv - uRip[i].xy) * asp;
    float r = length(d);
    float front = age * 0.33;
    float w = r - front;
    float fade = exp(-age * 1.15) / (1.0 + r * 6.0);
    float pack = exp(-w * w * 190.0);
    float wave = sin(w * 78.0) * pack * fade;
    // the splash itself, just behind the first ring
    wave += sin(w * 36.0) * exp(-w * w * 40.0) * fade * 0.35;
    vec2 dir = d / max(r, 0.0001);
    offs += dir * wave * 0.011 / asp;
    h += wave;
  }

  vec2 st = ((uv + offs) - 0.5) * uCover + 0.5;
  st.y = 1.0 - st.y; // video textures are top-down
  vec3 col = texture2D(uVid, st).rgb;

  // crests catch the light, troughs sit a touch darker
  col += vec3(1.0, 0.94, 0.8) * clamp(h * 2.0, 0.0, 1.0) * 0.11;
  col *= 1.0 + clamp(h, -1.0, 0.0) * 0.08;
  gl_FragColor = vec4(col, 1.0);
}`;

function compile(gl, type, src) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(sh) || "shader compile failed");
  }
  return sh;
}

export default function PondVideo({ src, poster, active = true, label }) {
  const canvasRef = useRef(null);
  const videoRef = useRef(null);
  const apiRef = useRef({ active, reduced: false });
  const [mode, setMode] = useState("poster"); // poster | gl | plain

  apiRef.current.active = active;

  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    apiRef.current.reduced = reduced;
    if (reduced) {
      setMode("poster");
      return;
    }

    let gl = null;
    try {
      gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    } catch {
      gl = null;
    }
    if (!gl) {
      setMode("plain");
      return;
    }

    let prog;
    try {
      prog = gl.createProgram();
      gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error("link failed");
    } catch (err) {
      console.error("PondVideo shader failed:", err);
      setMode("plain");
      return;
    }
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    const U = {
      vid: gl.getUniformLocation(prog, "uVid"),
      res: gl.getUniformLocation(prog, "uRes"),
      cover: gl.getUniformLocation(prog, "uCover"),
      time: gl.getUniformLocation(prog, "uTime"),
      rip: gl.getUniformLocation(prog, "uRip"),
    };
    gl.uniform1i(U.vid, 0);

    // ---- ripples ----
    const ripples = Array.from({ length: MAX_RIPPLES }, () => ({ x: 0, y: 0, t0: -1e9 }));
    const ripData = new Float32Array(MAX_RIPPLES * 3);
    let ripNext = 0;
    const addRipple = (x, y, now) => {
      const r = ripples[ripNext];
      ripNext = (ripNext + 1) % MAX_RIPPLES;
      r.x = x;
      r.y = y;
      r.t0 = now;
    };

    const host = canvas.closest("[data-pond-host]") || canvas.parentElement;
    let lastSpawn = 0;
    let lastX = -1e9;
    let lastY = -1e9;
    const toUv = (e) => {
      const b = canvas.getBoundingClientRect();
      return [(e.clientX - b.left) / b.width, 1 - (e.clientY - b.top) / b.height, b];
    };
    const onMove = (e) => {
      if (!apiRef.current.active) return;
      const now = performance.now() / 1000;
      const [x, y, b] = toUv(e);
      if (x < 0 || x > 1 || y < 0 || y > 1) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      if (now - lastSpawn < 0.22 || dx * dx + dy * dy < 70 * 70) return;
      lastSpawn = now;
      lastX = e.clientX;
      lastY = e.clientY;
      addRipple(x, y, now);
    };
    const onDown = (e) => {
      if (!apiRef.current.active) return;
      const now = performance.now() / 1000;
      const [x, y] = toUv(e);
      addRipple(x, y, now);
          };
    host?.addEventListener("pointermove", onMove, { passive: true });
    host?.addEventListener("pointerdown", onDown, { passive: true });

    // ---- sizing ----
    let W = 1;
    let H = 1;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(2, Math.round(Math.min(canvas.clientWidth, 1600 / dpr) * dpr));
      const h = Math.max(2, Math.round((canvas.clientHeight / Math.max(canvas.clientWidth, 1)) * w));
      if (w !== W || h !== H) {
        W = w;
        H = h;
        canvas.width = W;
        canvas.height = H;
        gl.viewport(0, 0, W, H);
      }
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    // ---- loop ----
    let raf = 0;
    let visible = true;
    let ready = false;
    let nextDrop = 3;
    const start = performance.now();

    const frame = () => {
      raf = 0;
      if (!visible || !apiRef.current.active) return;
      raf = requestAnimationFrame(frame);
      const now = performance.now() / 1000;
      const t = (performance.now() - start) / 1000;

      if (video.readyState >= 2 && video.videoWidth) {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video);
        if (!ready) {
          ready = true;
          setMode("gl");
        }
        const ca = W / H;
        const va = video.videoWidth / video.videoHeight;
        gl.uniform2f(U.cover, ca > va ? 1 : ca / va, ca > va ? va / ca : 1);
      } else if (!ready) {
        return;
      }

      // a drop falls every few seconds, somewhere in the lower two thirds
      if (now > nextDrop) {
        addRipple(0.12 + Math.random() * 0.76, 0.08 + Math.random() * 0.55, now);
        nextDrop = now + 4.5 + Math.random() * 3.5;
      }

      for (let i = 0; i < MAX_RIPPLES; i++) {
        const age = now - ripples[i].t0;
        ripData[i * 3] = ripples[i].x;
        ripData[i * 3 + 1] = ripples[i].y;
        ripData[i * 3 + 2] = age >= 0 && age < 4.5 ? age : -1;
      }
      gl.uniform2f(U.res, W, H);
      gl.uniform1f(U.time, t);
      gl.uniform3fv(U.rip, ripData);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    const kick = () => {
      if (!raf && visible && apiRef.current.active) raf = requestAnimationFrame(frame);
    };
    apiRef.current.kick = kick;

    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible) {
          if (apiRef.current.active) video.play().catch(() => {});
          kick();
        } else {
          video.pause();
        }
      },
      { threshold: 0.05 },
    );
    io.observe(canvas);

    const onVis = () => {
      if (document.hidden) video.pause();
      else if (visible && apiRef.current.active) {
        video.play().catch(() => {});
        kick();
      }
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      apiRef.current.kick = null;
      host?.removeEventListener("pointermove", onMove);
      host?.removeEventListener("pointerdown", onDown);
      document.removeEventListener("visibilitychange", onVis);
      ro.disconnect();
      io.disconnect();
      gl.deleteTexture(tex);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
    };
  }, []);

  // Start the clip from the top each time its slide comes round; pause it otherwise.
  useEffect(() => {
    const v = videoRef.current;
    if (!v || apiRef.current.reduced) return;
    if (active) {
      try {
        v.currentTime = 0;
      } catch {
        /* not loaded yet: it starts from 0 anyway */
      }
      v.play().catch(() => {});
      apiRef.current.kick?.();
    } else {
      v.pause();
    }
  }, [active]);

  return (
    <div role="img" aria-label={label} className="absolute inset-0 bg-[#1b261b]">
      {/* poster first, so the banner is never empty while the clip loads */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={poster}
        alt=""
        aria-hidden="true"
        fetchPriority="high"
        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
          mode === "gl" || mode === "plain" ? "opacity-0" : "opacity-100"
        }`}
      />
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
        className={
          mode === "plain"
            ? "absolute inset-0 w-full h-full object-cover"
            : "absolute w-px h-px opacity-0 pointer-events-none"
        }
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`absolute inset-0 w-full h-full transition-opacity duration-700 ${
          mode === "gl" ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  );
}
