"use client";

import { useEffect, useRef } from "react";
import BinaryChakra from "./binary-chakra";
import { heroTimeline } from "./hero-timeline";

const DATA_URL = "/origami-buddha-particles.bin";
const MASK_URL = "/origami-buddha-mask.bin";
const MASK_WIDTH = 512;
const MASK_HEIGHT = 512;
const MAX_PARTICLES = 255_000;
const BYTES_PER_PARTICLE = 8;
const ASSEMBLY_SECONDS = 1.6;
// The outermost chakra rings finish deploying at ~1.86s (delay + duration).
// Publish one final tick past that so every ring reaches its rotation wake-up
// threshold before the shared clock goes quiet.
const SETTLE_SECONDS = 2.2;

const RECON_VS = `#version 300 es
precision highp float;

layout(location = 0) in vec2 aCorner;
layout(location = 1) in vec2 aDest;
layout(location = 2) in vec2 aStart;
layout(location = 3) in vec3 aColor;
layout(location = 4) in vec4 aSeed;

uniform float uTime;
uniform float uDpr;
uniform float uReveal;
uniform vec2 uResolution;
uniform vec2 uMouse;
uniform float uMouseStrength;
uniform sampler2D uMask;

out vec2 vCorner;
out vec3 vColor;
out float vAlpha;

float easeOutCubic(float t) { return 1.0 - pow(1.0 - t, 3.0); }

void main() {
  float delay = aSeed.x * 0.28;
  float flight = 0.85 + aSeed.y * 0.40;
  float t = clamp((uTime - delay) / flight, 0.0, 1.0);
  float e = easeOutCubic(t);

  vec2 p0 = aStart;
  vec2 p2 = aDest;
  vec2 d = p2 - p0;
  vec2 perp = vec2(-d.y, d.x);
  vec2 p1 = (p0 + p2) * 0.5 + perp * (aSeed.z - 0.5) * 0.55;
  float omt = 1.0 - e;
  vec2 pos = omt * omt * p0 + 2.0 * omt * e * p1 + e * e * p2;

  float wob = sin(uTime * (2.2 + aSeed.w * 3.2) + aSeed.x * 41.0) * 0.010 * (1.0 - e);
  pos += vec2(wob, wob * 0.55);

  // Once settled, the sculpture keeps a barely perceptible ambient breath.
  // The amplitude is a fraction of a pixel on screen, so the face never loses
  // its shape and the figure never dissolves.
  vec2 breath = vec2(
    sin(uTime * 0.55 + aSeed.x * 19.0),
    cos(uTime * 0.47 + aSeed.y * 23.0)
  ) * 0.0012 * e;
  pos += breath;

  // Keep particles out of the protected Buddha silhouette during the cursor
  // interaction: they may only be nudged in the open white space around it.
  vec2 deltaBase = pos - uMouse;
  float distBase = length(deltaBase);
  float ring = smoothstep(0.0, 0.018, distBase) * exp(-distBase * distBase * 320.0);
  vec2 maskUv = pos * 0.5 + 0.5;
  float inside = texture(uMask, maskUv).r;
  float disturb = ring * uMouseStrength * (1.0 - inside);
  vec2 deltaNow = pos - uMouse;
  float distNow = length(deltaNow);
  vec2 away = deltaNow / max(distNow, 0.001);
  vec2 scatterDir = normalize(vec2(aSeed.z - 0.5, aSeed.w - 0.5) * 2.0 + vec2(0.001));
  vec2 emitDir = normalize(away * 1.4 + scatterDir * 0.6);
  vec2 pushed = pos + emitDir * (0.06 + aSeed.y * 0.14) * disturb;
  pos = mix(pushed, pos, texture(uMask, pushed * 0.5 + 0.5).r);

  // The sculpture is drawn entirely as a field of small, separate dots. Fine
  // dots around the head and hands keep the face and fingers legible; the
  // broader robe uses a slightly larger particle so the body keeps its weight.
  float head = smoothstep(0.10, 0.46, p2.y);
  float baseSize = mix(1.72, 1.32, head) * uDpr;
  baseSize *= 0.90 + aSeed.w * 0.20;
  // The silhouette mask keeps the interior denser than the outline: the body
  // carries full visual weight while the extreme boundary stays feathered.
  float edgeBand = (1.0 - inside) * smoothstep(0.55, 1.0, t);
  baseSize *= 1.0 + edgeBand * 0.10;
  float size = mix(0.40, 1.0, smoothstep(0.0, 0.26, t)) * baseSize;

  // One coherent crimson material. Modulation is kept tiny so no dot drifts
  // toward white and neighbouring regions do not flicker in brightness.
  vec3 colour = aColor * (0.99 + aSeed.w * 0.015);
  float alpha = smoothstep(0.0, 0.75, t) * (0.95 + aSeed.y * 0.05) * uReveal;
  alpha *= mix(0.88, 1.0, inside);
  alpha *= 0.985 + 0.015 * sin(uTime * 0.7 + aSeed.z * 27.0) * e;

  // Particles travel in from outside the viewport and become visible as they
  // approach their own target. Settled particles sit exactly on that target,
  // so the artwork itself is untouched.
  float proximity = 1.0 - smoothstep(0.16, 0.70, length(pos - p2));
  alpha *= proximity;

  // Fade particles smoothly before the canvas clips them. Without this, dots
  // are cut off exactly at the canvas edge, drawing a hard rectangle around
  // the formation. The falloff is continuous, so no boundary line is visible.
  vec2 toEdge = vec2(1.0) - abs(pos);
  alpha *= smoothstep(0.0, 0.10, min(toEdge.x, toEdge.y));

  vec2 offset = aCorner * (size * 0.5) * (2.0 / uResolution);
  gl_Position = vec4(pos + offset, 0.0, 1.0);
  vCorner = aCorner;
  vColor = colour;
  vAlpha = alpha;
}`;

const SIMPLE_FS = `#version 300 es
precision highp float;
in vec2 vCorner;
in vec3 vColor;
in float vAlpha;
out vec4 fragColor;
void main() {
  float a = smoothstep(1.0, 0.96, length(vCorner)) * vAlpha;
  if (a <= 0.002) discard;
  fragColor = vec4(vColor * a, a);
}`;

type Program = {
  program: WebGLProgram;
  vao: WebGLVertexArrayObject;
  buffers: WebGLBuffer[];
  count: number;
  uniforms: Record<string, WebGLUniformLocation | null>;
};

function mulberry32(seed: number): () => number {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("Unable to create shader");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(shader) ?? "Shader compilation failed");
  }
  return shader;
}

function createProgram(
  gl: WebGL2RenderingContext,
  vertexSource: string,
  fragmentSource: string,
  attributes: Array<{ location: number; data: Float32Array; size: number }>,
  count: number,
  names: string[],
): Program {
  const program = gl.createProgram();
  if (!program) throw new Error("Unable to create program");
  const vs = compile(gl, gl.VERTEX_SHADER, vertexSource);
  const fs = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) ?? "Program link failed");
  }

  const vao = gl.createVertexArray();
  if (!vao) throw new Error("Unable to create vertex array");
  const buffers: WebGLBuffer[] = [];
  gl.bindVertexArray(vao);
  for (const attribute of attributes) {
    const buffer = gl.createBuffer();
    if (!buffer) throw new Error("Unable to create buffer");
    buffers.push(buffer);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, attribute.data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(attribute.location);
    gl.vertexAttribPointer(attribute.location, attribute.size, gl.FLOAT, false, 0, 0);
    if (attribute.location !== 0) gl.vertexAttribDivisor(attribute.location, 1);
  }
  gl.bindVertexArray(null);

  const uniforms: Record<string, WebGLUniformLocation | null> = {};
  for (const name of names) uniforms[name] = gl.getUniformLocation(program, name);
  return { program, vao, buffers, count, uniforms };
}

function buildReconstruction(gl: WebGL2RenderingContext, data: ArrayBuffer): Program {
  const packed = new Uint8Array(data);
  const count = Math.min(MAX_PARTICLES, Math.floor(packed.byteLength / BYTES_PER_PARTICLE));
  const dest = new Float32Array(count * 2);
  const start = new Float32Array(count * 2);
  const color = new Float32Array(count * 3);
  const seed = new Float32Array(count * 4);
  const random = mulberry32(0x50415254);

  for (let i = 0; i < count; i++) {
    const b = i * BYTES_PER_PARTICLE;
    dest[i * 2] = ((packed[b] | (packed[b + 1] << 8)) / 65535) * 2 - 1;
    dest[i * 2 + 1] = 1 - ((packed[b + 2] | (packed[b + 3] << 8)) / 65535) * 2;
    color[i * 3] = packed[b + 4] / 255;
    color[i * 3 + 1] = packed[b + 5] / 255;
    color[i * 3 + 2] = packed[b + 6] / 255;

    // Enter from a wide ring outside the viewport so the figure assembles
    // from every direction instead of sliding in from four straight edges.
    const angle = random() * Math.PI * 2;
    const radius = 1.6 + random() * 1.4;
    start[i * 2] = Math.cos(angle) * radius * 1.25;
    start[i * 2 + 1] = Math.sin(angle) * radius;

    seed[i * 4] = random() * 0.9;
    seed[i * 4 + 1] = random();
    seed[i * 4 + 2] = random();
    seed[i * 4 + 3] = random();
  }

  return createProgram(
    gl,
    RECON_VS,
    SIMPLE_FS,
    [
      { location: 0, data: new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), size: 2 },
      { location: 1, data: dest, size: 2 },
      { location: 2, data: start, size: 2 },
      { location: 3, data: color, size: 3 },
      { location: 4, data: seed, size: 4 },
    ],
    count,
    ["uTime", "uDpr", "uReveal", "uResolution", "uMouse", "uMouseStrength", "uMask"],
  );
}

export default function OrigamiHero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const occluderRef = useRef<HTMLDivElement>(null);
  // One clock for every animated layer of the hero.
  const timeline = heroTimeline;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let disposed = false;
    let frameId = 0;
    let gl: WebGL2RenderingContext | null = null;
    let recon: Program | null = null;
    let maskTexture: WebGLTexture | null = null;
    const mouse: [number, number] = [0, 0];
    let mouseStrength = 0;
    let inView = true;
    let settled = false;
    let idleTimer = 0;
    let ratio = 1;
    let rect: DOMRect | null = null;
    let resume = () => {};
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const dpr = () => Math.min(window.devicePixelRatio || 1, 2);

    // Draw a smaller share of the cloud on narrow or less capable devices.
    // The source order is a deterministic random subset, so any prefix of the
    // buffer still reconstructs the whole sculpture at lower density. Hardware
    // capability cannot change at runtime, so sample it once here instead of
    // on every frame; only the viewport width is re-read, on resize.
    const cores = navigator.hardwareConcurrency ?? 4;
    const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
    const capability = cores <= 4 || memory <= 4 ? 0.8 : 1;
    let qualityFraction = 1;
    const updateQuality = () => {
      const w = window.innerWidth;
      const base = w < 640 ? 0.5 : w < 1024 ? 0.72 : 1;
      qualityFraction = Math.max(0.3, base * capability);
    };

    // Layout is read only on resize, never from the animation loop. Reading
    // clientWidth/clientHeight per frame forces a synchronous layout every
    // frame and is the main source of jank on this hero.
    const resize = () => {
      if (!gl) return;
      updateQuality();
      ratio = dpr();
      const w = Math.max(1, Math.round(canvas.clientWidth * ratio));
      const h = Math.max(1, Math.round(canvas.clientHeight * ratio));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
        // Resizing a WebGL canvas clears its drawing buffer. Reduced-motion
        // mode draws only once, so it has to be repainted immediately here.
        if (settled) draw(ASSEMBLY_SECONDS);
      }
      rect = canvas.getBoundingClientRect();
    };

    const draw = (time: number) => {
      if (!gl || !recon) return;
      const context = gl;
      context.clear(context.COLOR_BUFFER_BIT);
      context.activeTexture(context.TEXTURE0);
      if (maskTexture) context.bindTexture(context.TEXTURE_2D, maskTexture);

      context.useProgram(recon.program);
      context.uniform1f(recon.uniforms.uTime, time);
      context.uniform2f(recon.uniforms.uResolution, canvas.width, canvas.height);
      context.uniform2f(recon.uniforms.uMouse, mouse[0], mouse[1]);
      context.uniform1f(recon.uniforms.uMouseStrength, mouseStrength);
      context.uniform1i(recon.uniforms.uMask, 0);
      context.bindVertexArray(recon.vao);

      const settle = Math.min(1, Math.max(0, time / ASSEMBLY_SECONDS));
      const drawCount = Math.max(1, Math.floor(recon.count * qualityFraction));

      // A faint, undersized pass sits between the main dots and suggests
      // depth. It is deliberately too weak to close the gaps, so the figure
      // stays a particle cloud rather than becoming a solid surface.
      context.uniform1f(recon.uniforms.uDpr, ratio * (0.35 + 0.25 * settle));
      context.uniform1f(recon.uniforms.uReveal, 0.07 * settle);
      context.drawArraysInstanced(context.TRIANGLE_STRIP, 0, 4, drawCount);

      // Main particle pass: fine while travelling, full size once settled.
      context.uniform1f(recon.uniforms.uDpr, ratio * (0.55 + 0.45 * settle));
      context.uniform1f(recon.uniforms.uReveal, 0.82 + 0.18 * settle);
      context.drawArraysInstanced(context.TRIANGLE_STRIP, 0, 4, drawCount);
      context.bindVertexArray(null);
    };

    const setUp = (particleData: ArrayBuffer, maskData: ArrayBuffer) => {
      if (disposed) return;
      const context = canvas.getContext("webgl2", {
        alpha: true, antialias: false, depth: false, stencil: false,
        premultipliedAlpha: true, powerPreference: "high-performance",
      });
      if (!context) { canvas.dataset.state = "unsupported"; return; }
      gl = context;

      maskTexture = context.createTexture();
      context.bindTexture(context.TEXTURE_2D, maskTexture);
      context.pixelStorei(context.UNPACK_FLIP_Y_WEBGL, true);
      context.texImage2D(
        context.TEXTURE_2D, 0, context.R8, MASK_WIDTH, MASK_HEIGHT, 0,
        context.RED, context.UNSIGNED_BYTE, new Uint8Array(maskData),
      );
      context.texParameteri(context.TEXTURE_2D, context.TEXTURE_MIN_FILTER, context.LINEAR);
      context.texParameteri(context.TEXTURE_2D, context.TEXTURE_MAG_FILTER, context.LINEAR);
      context.texParameteri(context.TEXTURE_2D, context.TEXTURE_WRAP_S, context.CLAMP_TO_EDGE);
      context.texParameteri(context.TEXTURE_2D, context.TEXTURE_WRAP_T, context.CLAMP_TO_EDGE);
      context.pixelStorei(context.UNPACK_FLIP_Y_WEBGL, false);

      recon = buildReconstruction(context, particleData);
      context.disable(context.DEPTH_TEST);
      context.enable(context.BLEND);
      context.blendFunc(context.ONE, context.ONE_MINUS_SRC_ALPHA);
      context.clearColor(0, 0, 0, 0);
      resize();

      if (reduced) {
        settled = true;
        timeline.tick(SETTLE_SECONDS, 1);
        draw(ASSEMBLY_SECONDS);
        if (occluderRef.current) occluderRef.current.style.opacity = "1";
        document.documentElement.classList.add("hero-settled");
        canvas.dataset.state = "complete";
        return;
      }

      const startedAt = performance.now();
      canvas.dataset.state = "playing";

      // One rAF loop drives the formation. Once it settles the shared clock
      // stops publishing (no per-frame style writes across the hero) and the
      // near-static breath drops to ~10fps via a timer instead of 60 callbacks.
      const frame = (now: number) => {
        frameId = 0;
        if (disposed || !inView || document.hidden) return;
        const elapsed = (now - startedAt) / 1000;

        if (settled) {
          draw(elapsed);
          idleTimer = window.setTimeout(() => {
            idleTimer = 0;
            if (!disposed && inView && !document.hidden) {
              frameId = requestAnimationFrame(frame);
            }
          }, 100);
          return;
        }

        const formation = Math.min(1, elapsed / ASSEMBLY_SECONDS);
        timeline.tick(elapsed, formation);
        if (occluderRef.current) {
          occluderRef.current.style.opacity = String(formation * formation);
        }
        mouseStrength *= 0.97;
        draw(elapsed);

        if (elapsed >= ASSEMBLY_SECONDS) {
          settled = true;
          mouseStrength = 0;
          timeline.tick(SETTLE_SECONDS, 1);
          if (occluderRef.current) occluderRef.current.style.opacity = "1";
          document.documentElement.classList.add("hero-settled");
          if (canvas.dataset.state !== "complete") canvas.dataset.state = "complete";
        }
        frameId = requestAnimationFrame(frame);
      };

      resume = () => {
        if (disposed || frameId || idleTimer) return;
        frameId = requestAnimationFrame(frame);
      };
      resume();
    };

    Promise.all([
      fetch(DATA_URL).then((r) => {
        if (!r.ok) throw new Error("particle data");
        return r.arrayBuffer();
      }),
      fetch(MASK_URL).then((r) => {
        if (!r.ok) throw new Error("mask data");
        return r.arrayBuffer();
      }),
    ])
      .then(([particleData, maskData]) => setUp(particleData, maskData))
      .catch(() => {
        if (disposed) return;
        // The gates, navigation and copy share this clock: complete it even if
        // the particle data fails so the page is never left hidden.
        settled = true;
        timeline.tick(4, 1);
        document.documentElement.classList.add("hero-settled");
        canvas.dataset.state = "error";
      });

    const onPointerMove = (event: PointerEvent) => {
      if (reduced || settled || !rect) return;
      const r = rect;
      if (event.clientX < r.left || event.clientX > r.right ||
          event.clientY < r.top || event.clientY > r.bottom) return;
      mouse[0] = ((event.clientX - r.left) / r.width) * 2 - 1;
      mouse[1] = 1 - ((event.clientY - r.top) / r.height) * 2;
      mouseStrength = 1;
    };
    const onVisibility = () => { if (!document.hidden) resume(); };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    const observer =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(
            ([entry]) => {
              inView = entry.isIntersecting;
              if (inView) resume();
            },
            { rootMargin: "120px" },
          );
    observer?.observe(canvas);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      if (idleTimer) window.clearTimeout(idleTimer);
      observer?.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      const context = gl;
      if (context) {
        if (recon) {
          recon.buffers.forEach((buffer) => context.deleteBuffer(buffer));
          context.deleteVertexArray(recon.vao);
          context.deleteProgram(recon.program);
        }
        if (maskTexture) context.deleteTexture(maskTexture);
      }
    };
  }, [timeline]);

  return (
    <div className="hero-phone" aria-hidden="true">
      {/* Warm halo plus soft edge dissolves — all decorative, all inert. The
          bottom dissolve lives on .hero::after so it spans the full boundary. */}
      <div className="hero-phone__glow" />
      <div className="hero-phone__fade hero-phone__fade--vertical" />
      {/* Separate from the clipped frame so the drop shadow is never cut off. */}
      <div className="hero-phone__shadow" />
      <div className="hero-phone__screen">
        {/* The tint arrives with the device wipe, underneath the untouched art. */}
        <div className="hero-phone__screen-fill" />
        {/* A square stage keeps the WebGL canvas undistorted. The portrait
            screen reveals its top portion; the figure runs off the fold. */}
        <div className="hero-art__stage">
          <BinaryChakra timeline={timeline} />
          <div ref={occluderRef} className="hero-art__occluder" />
          <canvas ref={canvasRef} className="hero-art__canvas" />
        </div>
      </div>

      {/* Only the device outline wipes in — the sculpture is already present. */}
      <div className="hero-phone__frame">
        <span className="hero-phone__notch" />
      </div>
    </div>
  );
}
