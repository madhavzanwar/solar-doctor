"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { isLoggedIn } from "@/lib/api";

const SINK = 240;
const RISE = 820;
const DEPTH = 0.27;

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

const VERTEX_SHADER = `#version 300 es
void main(){
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;
uniform vec2 R;
uniform float T, S, K;
out vec4 O;

float h(vec2 p){
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float n(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(h(i), h(i + vec2(1.0, 0.0)), f.x),
    mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

float fbm(vec2 p){
  float a = 0.5, s = 0.0;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  p = mat2(0.8, 0.6, -0.6, 0.8) * p + 5.3;
  for(int i = 0; i < 5; i++){
    s += a * n(p);
    p = m * p;
    a *= 0.5;
  }
  return s;
}

void main(){
  vec2 uv = gl_FragCoord.xy / R;
  uv.y = 1.0 - uv.y;
  float asp = R.x / R.y;
  vec2 p = vec2(uv.x * asp, uv.y);
  float t = T * 0.05;
  vec2 w = vec2(fbm(p * 1.3 + vec2(t, -t * 0.6)), fbm(p * 1.3 + vec2(-t * 0.8, t) + 7.0));
  float d = fbm(p * 1.9 + w * 1.7 + vec2(t * 1.6, -t * 1.1 + S * 0.5));
  float e = fbm(p * 0.9 - w + vec2(-t, t * 0.5) + 3.0);
  float low = smoothstep(0.70, 1.04, uv.y + (d - 0.5) * 0.34);
  float side = smoothstep(0.2, 0.0, uv.x + (e - 0.5) * 0.28) + smoothstep(0.8, 1.0, uv.x + (e - 0.5) * 0.28);
  side *= smoothstep(0.25, 0.6, uv.y) * 0.2;
  float wisps = smoothstep(0.5, 0.78, d) * smoothstep(0.22, 0.5, uv.y) * smoothstep(0.86, 0.6, uv.y) * 0.18;
  float rest = clamp(low + side + wisps, 0.0, 1.0);
  float front = 1.02 - S * 0.68;
  float rise = smoothstep(front - 0.02, front + 0.26, uv.y + (d - 0.5) * 0.5);
  float haze = S * (0.3 + 0.46 * d);
  float a = clamp(max(rest, max(rise * 0.97, haze)), 0.0, 1.0);
  vec3 dayA = vec3(0.97, 0.93, 0.84), dayB = vec3(0.79, 0.78, 0.71);
  vec3 nitA = vec3(0.40, 0.45, 0.57), nitB = vec3(0.15, 0.19, 0.29);
  vec3 c = mix(mix(dayB, dayA, d * 1.15), mix(nitB, nitA, d * 1.1), K);
  vec2 porchDelta = (uv - vec2(0.72, 0.74)) * vec2(1.7, 2.6);
  float porch = exp(-dot(porchDelta, porchDelta) * 3.2);
  c = mix(c, vec3(0.86, 0.55, 0.27), K * porch * 0.42 * (1.0 - S));
  O = vec4(c * a, a);
}`;

export function Hero() {
  const heroRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const setMRef = useRef<HTMLDivElement>(null);
  const setNRef = useRef<HTMLDivElement>(null);
  const pickRef = useRef<(n: 0 | 1) => void>(() => {});
  const [isNight, setIsNight] = useState(true);
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    setLoggedIn(isLoggedIn());
  }, []);

  useEffect(() => {
    const heroEl = heroRef.current;
    const cv = canvasRef.current;
    if (!heroEl || !cv) return;

    const calm =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion:reduce)").matches;

    let target = 1;
    let from = 1;
    let start = -1e9;
    let queued: number | null = null;
    let swapped = true;
    let k = 1;
    let animating = false;
    let clock = 0;
    let rafId = 0;

    let gl: WebGL2RenderingContext | null = null;
    try {
      gl = cv.getContext("webgl2", {
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
      });
    } catch {
      gl = null;
    }

    const U: Record<string, WebGLUniformLocation | null> = {};
    if (gl) {
      const sh = (type: number, src: string) => {
        const o = gl!.createShader(type);
        if (!o) return null;
        gl!.shaderSource(o, src);
        gl!.compileShader(o);
        if (!gl!.getShaderParameter(o, gl!.COMPILE_STATUS)) {
          console.error(gl!.getShaderInfoLog(o));
        }
        return o;
      };
      const pr = gl.createProgram();
      const vs = sh(gl.VERTEX_SHADER, VERTEX_SHADER);
      const fs = sh(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
      if (pr && vs && fs) {
        gl.attachShader(pr, vs);
        gl.attachShader(pr, fs);
        gl.linkProgram(pr);
        gl.useProgram(pr);
        for (const u of ["R", "T", "S", "K"]) {
          U[u] = gl.getUniformLocation(pr, u);
        }
      }
    }

    const size = () => {
      if (!gl || !cv) return;
      const w = Math.round(Math.min(window.innerWidth, 960));
      const h = Math.max(1, Math.round((w * window.innerHeight) / Math.max(1, window.innerWidth)));
      if (cv.width !== w || cv.height !== h) {
        cv.width = w;
        cv.height = h;
        gl.viewport(0, 0, w, h);
      }
    };
    window.addEventListener("resize", size);
    size();

    const show = (n: number) => {
      setMRef.current?.classList.toggle("is-on", !n);
      setNRef.current?.classList.toggle("is-on", !!n);
    };

    const begin = (n: number, now: number) => {
      target = n;
      from = k;
      start = now;
      swapped = false;
      animating = true;
    };

    pickRef.current = (n: 0 | 1) => {
      if (n === target && queued === null) return;
      setIsNight(n === 1);
      if (calm) {
        target = n;
        k = n;
        show(n);
        heroEl.style.setProperty("--k", k.toFixed(3));
        heroEl.style.setProperty("--k2", k.toFixed(3));
        return;
      }
      if (animating) queued = n;
      else begin(n, clock);
    };

    const frame = (now: number) => {
      clock = now;
      const d = now - start;
      let y = 0;
      let s = 0;
      let dip = 0;
      let k2 = k;

      if (animating) {
        if (d < SINK) {
          const x = d / SINK;
          y = x * x * (3 - 2 * x) * DEPTH;
        } else {
          if (!swapped) {
            swapped = true;
            show(target);
          }
          const x = clamp((d - SINK) / RISE);
          y = Math.pow(1 - x, 3.4) * DEPTH;
        }
        s = smooth(0, SINK * 0.92, d) * (1 - smooth(SINK + 70, SINK + RISE * 0.92, d));
        dip = smooth(30, 190, d) * (1 - smooth(330, 720, d));
        k = from + (target - from) * smooth(120, 520, d);
        k2 = from + (target - from) * smooth(340, 760, d);
        if (d >= SINK + RISE) {
          animating = false;
          k = k2 = target;
          y = s = dip = 0;
          if (queued !== null && queued !== target) {
            const q = queued;
            queued = null;
            begin(q, now);
          } else {
            queued = null;
          }
        }
      }

      heroEl.style.setProperty("--sink", (y * window.innerHeight).toFixed(1) + "px");
      heroEl.style.setProperty("--k", k.toFixed(3));
      heroEl.style.setProperty("--k2", k2.toFixed(3));
      heroEl.style.setProperty("--dip", dip.toFixed(3));

      if (gl) {
        gl.uniform2f(U.R, cv.width, cv.height);
        gl.uniform1f(U.T, now / 1000);
        gl.uniform1f(U.S, s);
        gl.uniform1f(U.K, k);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    };

    const loop = (t: number) => {
      frame(t);
      rafId = window.requestAnimationFrame(loop);
    };
    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", size);
    };
  }, []);

  return (
    <section ref={heroRef} className="sd-lumen-hero" aria-label="Solar Doctor Hero">
      <div className="sd-lumen-layer sd-lumen-sky">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img id="skyM" alt="" src="/images/hero/sky-morning.webp" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img id="skyN" className="sd-lumen-sky-n" alt="" src="/images/hero/sky-night.webp" />
      </div>

      <div className="sd-lumen-layer sd-lumen-home">
        <div ref={setMRef} className="sd-lumen-set" id="setM">
          <div className="sd-lumen-layer sd-lumen-ground">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt="" src="/images/hero/ground-morning.webp" />
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="sd-lumen-cut"
            alt="A charcoal farmhouse with solar panels in soft morning light"
            src="/images/hero/house-morning.webp"
          />
        </div>
        <div ref={setNRef} className="sd-lumen-set is-on" id="setN">
          <div className="sd-lumen-layer sd-lumen-ground">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt="" src="/images/hero/ground-night.webp" />
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="sd-lumen-cut"
            alt="The same farmhouse at dusk with warm amber windows"
            src="/images/hero/house-night.webp"
          />
        </div>
      </div>

      <div className="sd-lumen-tilt" aria-hidden="true" />
      <canvas ref={canvasRef} id="fog" className="sd-lumen-fog" aria-hidden="true" />

      <div className="sd-lumen-ui">
        <header className="sd-lumen-bar">
          <Link className="sd-lumen-logo" href="/" aria-label="Solar Doctor">
            <svg viewBox="0 0 40 40" aria-hidden="true">
              <g fill="color-mix(in srgb,#6d8f2a calc((1 - var(--k))*100%),#d8ee8e)">
                <circle cx="20" cy="20" r="0" />
                <path id="sd-sun-ray" d="M18.3 3.5h3.4l.9 8.4h-5.2Z" />
                <use href="#sd-sun-ray" transform="rotate(30 20 20)" />
                <use href="#sd-sun-ray" transform="rotate(60 20 20)" />
                <use href="#sd-sun-ray" transform="rotate(90 20 20)" />
                <use href="#sd-sun-ray" transform="rotate(120 20 20)" />
                <use href="#sd-sun-ray" transform="rotate(150 20 20)" />
                <use href="#sd-sun-ray" transform="rotate(180 20 20)" />
                <use href="#sd-sun-ray" transform="rotate(210 20 20)" />
                <use href="#sd-sun-ray" transform="rotate(240 20 20)" />
                <use href="#sd-sun-ray" transform="rotate(270 20 20)" />
                <use href="#sd-sun-ray" transform="rotate(300 20 20)" />
                <use href="#sd-sun-ray" transform="rotate(330 20 20)" />
              </g>
            </svg>
            Solar Doctor
          </Link>

          <ul className="sd-lumen-links">
            <li>
              <a href="#how-it-works">How It Works</a>
            </li>
            <li>
              <a href="#features">Features</a>
            </li>
            <li>
              <Link href="/dashboard">Dashboard</Link>
            </li>
            <li>
              <Link href="/dashboard/inspections">Inspections</Link>
            </li>
            <li>
              <Link href="/dashboard/map">GIS Map</Link>
            </li>
          </ul>

          <div className="sd-lumen-side">
            {loggedIn ? (
              <>
                <Link href="/dashboard/alerts">Alerts</Link>
                <Link className="sd-lumen-cta" href="/dashboard">
                  Open Dashboard
                </Link>
              </>
            ) : (
              <>
                <Link href="/login">Sign In</Link>
                <Link className="sd-lumen-cta" href="/register">
                  Get Started
                </Link>
              </>
            )}
          </div>
        </header>

        <h1>
          <span className="l1">Zero Silent Loss</span>
          <span>
            <i>for every</i> <span className="y">Solar Array</span>
          </span>
        </h1>

        <div className="sd-lumen-dock">
          <div className="sd-lumen-toggle" role="group" aria-label="Time of day">
            <button
              id="bm"
              type="button"
              className="sd-lumen-bm"
              aria-pressed={!isNight}
              onClick={() => pickRef.current(0)}
            >
              <b>Morning</b>
              <small>Physics &amp; Vision AI</small>
            </button>
            <button
              id="bn"
              type="button"
              className="sd-lumen-bn"
              aria-pressed={isNight}
              onClick={() => pickRef.current(1)}
            >
              <b>Night</b>
              <small>Live SCADA &amp; ROI</small>
            </button>
          </div>
          <p className="sd-lumen-cap">
            Detect silent yield loss against a physics baseline, diagnose panel defects
            <br />
            with explainable AI, and verify every repair in recovered kWh.
          </p>
        </div>
      </div>
    </section>
  );
}
