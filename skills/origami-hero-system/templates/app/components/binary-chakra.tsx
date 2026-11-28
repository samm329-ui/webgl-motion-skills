"use client";

import { useEffect, useRef } from "react";
import type { CSSProperties, ReactNode } from "react";
import { easeOutBack, type HeroTimeline } from "./hero-timeline";

/**
 * A nine-layer computational mandala. Every ring is an independent mechanism
 * that unfolds from the shared centre on its own schedule, overshoots, settles,
 * and only then spins up to its continuous rotation. Fine detail — micro
 * binary, segmented scales, mandala webs, circuit traces and tiny symbols — is
 * batched into path strings so the drawing stays light in the DOM.
 *
 * The geometry below is unchanged from the original design; only the lifecycle
 * (deployment) has been added.
 */

const C = 400;
const TAU = Math.PI * 2;
const BINARY = "0101101001";
const RED = "#B83A3A";
const DEEP = "#8C1515";
const LIGHT = "#D98888";
const MONO = '"SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace';

const n = (v: number) => Math.round(v * 100) / 100;

function point(radius: number, angle: number) {
  return { x: C + radius * Math.cos(angle), y: C + radius * Math.sin(angle) };
}

function degrees(radians: number) {
  return n((radians * 180) / Math.PI);
}

/* ------------------------------------------------------------------ *
 * Deployment configuration — one entry per concentric layer.
 * ------------------------------------------------------------------ */

type RingConfig = {
  delay: number;          // start offset after the chakra sequence begins
  duration: number;       // expansion time
  overshoot: number;      // easeOutBack strength (small = precise)
  initialScale: number;   // compressed starting radius
  rotationStart: number;  // deployment progress at which rotation wakes up
  detailStart: number;    // progress at which fine markings begin to appear
};

// Inner rings are fast and decisive; outer rings expand wider and more slowly.
// Every layer of the hero — particles, chakra, navigation and copy — begins
// its reveal together on the shared clock. The chakra's rings still deploy
// one after another, but the sequence starts at the same instant.
const CHAKRA_START = 0;
const RINGS: RingConfig[] = [
  { delay: 0.00, duration: 0.50, overshoot: 1.60, initialScale: 0.05, rotationStart: 0.72, detailStart: 0.30 },
  { delay: 0.16, duration: 0.52, overshoot: 1.35, initialScale: 0.06, rotationStart: 0.76, detailStart: 0.32 },
  { delay: 0.32, duration: 0.60, overshoot: 1.30, initialScale: 0.06, rotationStart: 0.78, detailStart: 0.34 },
  { delay: 0.50, duration: 0.58, overshoot: 1.25, initialScale: 0.07, rotationStart: 0.78, detailStart: 0.36 },
  { delay: 0.66, duration: 0.56, overshoot: 1.45, initialScale: 0.07, rotationStart: 0.80, detailStart: 0.34 },
  { delay: 0.84, duration: 0.66, overshoot: 1.20, initialScale: 0.06, rotationStart: 0.80, detailStart: 0.38 },
  { delay: 1.04, duration: 0.70, overshoot: 1.15, initialScale: 0.05, rotationStart: 0.82, detailStart: 0.38 },
  { delay: 1.24, duration: 0.62, overshoot: 1.50, initialScale: 0.05, rotationStart: 0.84, detailStart: 0.30 },
];

/* ------------------------------------------------------------------ *
 * Batched geometry helpers — each returns one SVG path `d` string.
 * ------------------------------------------------------------------ */

function ticksPath({
  radius, count, length, phase = 0, inward = false,
}: {
  radius: number; count: number; length: number; phase?: number; inward?: boolean;
}) {
  let d = "";
  for (let i = 0; i < count; i++) {
    const a = phase + (i / count) * TAU;
    const p = point(radius, a);
    const q = point(radius + (inward ? -length : length), a);
    d += `M${n(p.x)} ${n(p.y)}L${n(q.x)} ${n(q.y)} `;
  }
  return d;
}

function arcSegmentsPath(radius: number, count: number, arc: number, phase = 0) {
  let d = "";
  for (let i = 0; i < count; i++) {
    const a0 = phase + (i / count) * TAU;
    const p = point(radius, a0);
    const q = point(radius, a0 + arc);
    d += `M${n(p.x)} ${n(p.y)}A${radius} ${radius} 0 0 1 ${n(q.x)} ${n(q.y)} `;
  }
  return d;
}

function dotsPath(radius: number, count: number, dot = 1.2, phase = 0) {
  let d = "";
  for (let i = 0; i < count; i++) {
    const p = point(radius, phase + (i / count) * TAU);
    d += `M${n(p.x - dot)} ${n(p.y)}a${n(dot)} ${n(dot)} 0 1 0 ${n(dot * 2)} 0a${n(dot)} ${n(dot)} 0 1 0 ${n(-dot * 2)} 0 `;
  }
  return d;
}

function diamondsPath(radius: number, count: number, size = 3, phase = 0) {
  let d = "";
  for (let i = 0; i < count; i++) {
    const p = point(radius, phase + (i / count) * TAU);
    d += `M${n(p.x)} ${n(p.y - size)}L${n(p.x + size)} ${n(p.y)}L${n(p.x)} ${n(p.y + size)}L${n(p.x - size)} ${n(p.y)}Z `;
  }
  return d;
}

function crosshairsPath(radius: number, count: number, size = 3.5, phase = 0) {
  let d = "";
  for (let i = 0; i < count; i++) {
    const p = point(radius, phase + (i / count) * TAU);
    d += `M${n(p.x - size)} ${n(p.y)}L${n(p.x + size)} ${n(p.y)}M${n(p.x)} ${n(p.y - size)}L${n(p.x)} ${n(p.y + size)} `;
  }
  return d;
}

function spokesPath(inner: number, outer: number, count: number, phase = 0) {
  let d = "";
  for (let i = 0; i < count; i++) {
    const a = phase + (i / count) * TAU;
    const p = point(inner, a);
    const q = point(outer, a);
    d += `M${n(p.x)} ${n(p.y)}L${n(q.x)} ${n(q.y)} `;
  }
  return d;
}

function petalsPath(radius: number, count: number, depth: number, phase = 0) {
  let d = "";
  for (let i = 0; i < count; i++) {
    const a0 = phase + (i / count) * TAU;
    const p = point(radius, a0);
    const q = point(radius, a0 + TAU / count);
    const mid = point(radius - depth, a0 + TAU / (2 * count));
    d += `M${n(p.x)} ${n(p.y)}Q${n(mid.x)} ${n(mid.y)} ${n(q.x)} ${n(q.y)} `;
  }
  return d;
}

function circuitPath(radius: number, count: number, phase = 0, rise = 9, run = 7) {
  let d = "";
  for (let i = 0; i < count; i++) {
    const a = phase + (i / count) * TAU;
    const p0 = point(radius, a);
    const p1 = point(radius + rise, a);
    const a2 = a + run / (radius + rise);
    const p2 = point(radius + rise, a2);
    const p3 = point(radius + rise + 5, a2);
    d += `M${n(p0.x)} ${n(p0.y)}L${n(p1.x)} ${n(p1.y)}L${n(p2.x)} ${n(p2.y)}L${n(p3.x)} ${n(p3.y)} `;
  }
  return d;
}

/** A single tiny glyph, rotated so it sits tangent to its circular path. */
function glyphPath(ch: string, x: number, y: number, rotDeg: number, size: number) {
  const r = (rotDeg * Math.PI) / 180;
  const cs = Math.cos(r);
  const sn = Math.sin(r);
  const t = (lx: number, ly: number) => `${n(x + lx * cs - ly * sn)} ${n(y + lx * sn + ly * cs)}`;
  if (ch === "0") {
    const rx = size * 0.28;
    const ry = size * 0.46;
    return `M${t(-rx, 0)}A${n(rx)} ${n(ry)} ${n(rotDeg)} 0 0 ${t(rx, 0)}A${n(rx)} ${n(ry)} ${n(rotDeg)} 0 0 ${t(-rx, 0)} `;
  }
  return `M${t(0, -size * 0.44)}L${t(0, size * 0.44)}M${t(-size * 0.26, size * 0.44)}L${t(size * 0.26, size * 0.44)} `;
}

/** Short binary clusters distributed evenly around a circle. */
function microBinaryRing({
  radius, copies, pattern = "0101", size = 5.5, spacing = 6.2,
  phase = -Math.PI / 2, reverse = false,
}: {
  radius: number; copies: number; pattern?: string; size?: number;
  spacing?: number; phase?: number; reverse?: boolean;
}) {
  const dir = reverse ? -1 : 1;
  const step = spacing / radius;
  let d = "";
  for (let i = 0; i < copies; i++) {
    const base = phase + dir * (i / copies) * TAU;
    for (let j = 0; j < pattern.length; j++) {
      const a = base + dir * (j - (pattern.length - 1) / 2) * step;
      const p = point(radius, a);
      d += glyphPath(pattern[j], p.x, p.y, degrees(a) + 90, size);
    }
  }
  return d;
}

/* ------------------------------------------------------------------ *
 * Element helpers for the larger, legible structures.
 * ------------------------------------------------------------------ */

function binaryArc({
  radius, count, size, phase = -Math.PI / 2, reverse = false,
  opacity = 0.8, color = RED, weight = 500, tracking = 1,
}: {
  radius: number; count: number; size: number; phase?: number; reverse?: boolean;
  opacity?: number; color?: string; weight?: number; tracking?: number;
}) {
  return Array.from({ length: count }, (_, i) => {
    const angle = phase + (i / count) * TAU * (reverse ? -1 : 1);
    const { x, y } = point(radius, angle);
    const rotation = degrees(angle) + 90;
    // Each glyph carries its own reveal threshold, so digits light up in
    // sequence around the circumference instead of all appearing at once.
    const reveal = 0.30 + 0.45 * (i / count);
    return (
      <text
        key={i}
        className="chakra-glyph"
        style={{ "--d": reveal } as CSSProperties}
        x={n(x)}
        y={n(y)}
        transform={`rotate(${rotation} ${n(x)} ${n(y)})`}
        textAnchor="middle"
        dominantBaseline="central"
        fontFamily={MONO}
        fontSize={size}
        fontWeight={weight}
        letterSpacing={tracking}
        fill={color}
        fillOpacity={opacity}
      >
        {BINARY[i % BINARY.length]}
      </text>
    );
  });
}

function gearTeeth({
  radius, count, width, height, opacity = 0.45, color = DEEP, phase = 0,
}: {
  radius: number; count: number; width: number; height: number;
  opacity?: number; color?: string; phase?: number;
}) {
  return Array.from({ length: count }, (_, i) => {
    const angle = phase + (i / count) * TAU;
    const p = point(radius, angle);
    return (
      <rect
        key={i}
        className="chakra-detail"
        x={n(p.x - width / 2)}
        y={n(p.y - height / 2)}
        width={width}
        height={height}
        transform={`rotate(${degrees(angle) + 90} ${n(p.x)} ${n(p.y)})`}
        fill={color}
        opacity={i % 5 === 0 ? opacity * 1.6 : opacity}
      />
    );
  });
}

function orbitalNodes({
  radius, count, dot, opacity = 0.5, color = RED, phase = 0,
}: {
  radius: number; count: number; dot: number;
  opacity?: number; color?: string; phase?: number;
}) {
  return Array.from({ length: count }, (_, i) => {
    const angle = phase + (i / count) * TAU;
    const p = point(radius, angle);
    const major = i % 6 === 0;
    return (
      <g key={i} className="chakra-detail" style={{ "--bo": major ? Math.min(1, opacity * 1.8) : opacity } as CSSProperties} opacity={major ? Math.min(1, opacity * 1.8) : opacity}>
        <circle cx={n(p.x)} cy={n(p.y)} r={major ? dot * 1.7 : dot} fill={color} />
        {major && (
          <circle cx={n(p.x)} cy={n(p.y)} r={dot * 3.2} fill="none" stroke={color} strokeWidth={0.8} opacity={0.7} />
        )}
      </g>
    );
  });
}

function starPath(points: number, outer: number, inner: number, phase = -Math.PI / 2) {
  let d = "";
  for (let i = 0; i < points * 2; i++) {
    const radius = i % 2 === 0 ? outer : inner;
    const p = point(radius, phase + (i / (points * 2)) * TAU);
    d += `${i === 0 ? "M" : "L"}${n(p.x)} ${n(p.y)} `;
  }
  return `${d}Z`;
}

function cardinalSquares(radius: number, size: number, color = DEEP, opacity = 0.85) {
  return [0, 90, 180, 270].map((angle) => {
    const p = point(radius, (angle * Math.PI) / 180);
    return (
      <rect key={angle} className="chakra-detail" style={{ "--bo": opacity } as CSSProperties} x={n(p.x - size / 2)} y={n(p.y - size / 2)} width={size} height={size} fill={color} opacity={opacity} />
    );
  });
}

function circle(radius: number, opacity: number, stroke = RED, width = 1, dash?: string) {
  return (
    <circle cx={C} cy={C} r={radius} fill="none" stroke={stroke} strokeWidth={width} strokeDasharray={dash} opacity={opacity} />
  );
}

/* ------------------------------------------------------------------ *
 * Two nested groups: the outer one deploys (scale + opacity, driven by JS),
 * the inner one rotates (CSS). Keeping the transforms on separate elements
 * means expansion and rotation never fight over the same `transform`.
 * ------------------------------------------------------------------ */

const CENTER_STYLE: CSSProperties = {
  transformBox: "view-box",
  transformOrigin: "400px 400px",
};

type RingProps = {
  index: number;
  direction: "cw" | "ccw";
  duration: number;
  children: ReactNode;
  registerDeploy: (index: number, el: SVGGElement | null) => void;
  registerSpin: (index: number, el: SVGGElement | null) => void;
};

function Ring({ index, direction, duration, children, registerDeploy, registerSpin }: RingProps) {
  const cfg = RINGS[index - 1];
  return (
    <g
      ref={(el) => registerDeploy(index - 1, el)}
      className="chakra-deploy"
      style={{ ...CENTER_STYLE, opacity: 0, ["--dd" as string]: cfg.detailStart }}
    >
      <g
        ref={(el) => registerSpin(index - 1, el)}
        className="chakra-ring"
        style={{
          ...CENTER_STYLE,
          animationDuration: `${duration}s`,
          animationDirection: direction === "cw" ? "normal" : "reverse",
        }}
      >
        {children}
      </g>
    </g>
  );
}

export default function BinaryChakra({ timeline }: { timeline: HeroTimeline }) {
  const deployRefs = useRef<Array<SVGGElement | null>>([]);
  const spinRefs = useRef<Array<SVGGElement | null>>([]);
  const bloomRef = useRef<SVGCircleElement | null>(null);
  const axesRef = useRef<SVGGElement | null>(null);

  const registerDeploy = (index: number, el: SVGGElement | null) => {
    deployRefs.current[index] = el;
  };
  const registerSpin = (index: number, el: SVGGElement | null) => {
    spinRefs.current[index] = el;
  };

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const apply = (elapsed: number) => {
      const t0 = elapsed - CHAKRA_START;

      for (let i = 0; i < RINGS.length; i++) {
        const cfg = RINGS[i];
        const progress = reduced
          ? 1
          : Math.min(1, Math.max(0, (t0 - cfg.delay) / cfg.duration));

        const deploy = deployRefs.current[i];
        if (deploy) {
          if (progress <= 0) {
            deploy.style.transform = `scale(${cfg.initialScale})`;
            deploy.style.opacity = "0";
          } else {
            const eased = easeOutBack(progress, cfg.overshoot);
            const scale = cfg.initialScale + (1 - cfg.initialScale) * Math.max(0.02, eased);
            deploy.style.transform = `scale(${scale})`;
            deploy.style.opacity = String(Math.min(1, progress / 0.22) ** 1.3);
          }
          deploy.style.setProperty("--deploy", String(reduced ? 1 : progress));
        }

        // Rotation wakes up partway through deployment and resumes from where
        // the CSS animation has been paused — no angular jump, no reset.
        const spin = spinRefs.current[i];
        if (spin && (reduced || progress >= cfg.rotationStart)) {
          spin.style.animationPlayState = "running";
        }
      }

      if (bloomRef.current) {
        bloomRef.current.style.opacity = reduced
          ? "1"
          : String(Math.min(1, Math.max(0, t0 / 0.55)));
      }
      if (axesRef.current) {
        axesRef.current.style.opacity = reduced
          ? "0.16"
          : String(0.16 * Math.min(1, Math.max(0, (t0 - 1.3) / 0.5)));
      }
    };

    // Dormant at first paint: the chakra is compressed and invisible while the
    // Buddha assembles.
    apply(0);
    const unsubscribe = timeline.subscribe((elapsed) => apply(elapsed));
    return unsubscribe;
  }, [timeline]);

  return (
    <svg className="binary-chakra" viewBox="0 0 800 800" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="chakra-bloom" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={RED} stopOpacity="0.08" />
          <stop offset="55%" stopColor={RED} stopOpacity="0.03" />
          <stop offset="100%" stopColor={RED} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle ref={bloomRef} cx={C} cy={C} r={360} fill="url(#chakra-bloom)" style={{ opacity: 0 }} />

      {/* 1 — Central halo: fine radial geometry and tiny orbital nodes. */}
      <Ring index={1} direction="ccw" duration={145} registerDeploy={registerDeploy} registerSpin={registerSpin}>
        {circle(58, 0.42)}
        {circle(52, 0.22, DEEP)}
        {circle(36, 0.2, LIGHT, 0.9, "1 3")}
        {circle(30, 0.5, DEEP)}
        {circle(9, 0.65, DEEP, 1.2)}
        <path className="chakra-detail" style={{ "--bo": 0.6 } as CSSProperties} d={starPath(8, 46, 21)} fill="none" stroke={RED} strokeWidth={0.9} opacity={0.6} />
        <path className="chakra-detail" style={{ "--bo": 0.55 } as CSSProperties} d={starPath(8, 40, 24, -Math.PI / 2 + Math.PI / 8)} fill="none" stroke={LIGHT} strokeWidth={0.7} opacity={0.55} />
        <path className="chakra-detail" style={{ "--bo": 0.32 } as CSSProperties} d={spokesPath(30, 46, 8, -Math.PI / 2)} fill="none" stroke={DEEP} strokeWidth={0.6} opacity={0.32} />
        <path className="chakra-detail" style={{ "--bo": 0.5 } as CSSProperties} d={dotsPath(46, 8, 1.5, -Math.PI / 2)} fill={DEEP} opacity={0.5} />
        <path className="chakra-detail" style={{ "--bo": 0.45 } as CSSProperties} d={crosshairsPath(52, 8, 2.6)} fill="none" stroke={RED} strokeWidth={0.7} opacity={0.45} />
        {binaryArc({ radius: 41, count: 20, size: 7, opacity: 0.7 })}
      </Ring>

      {/* 2 — Inner orbital ring: dense miniature binary sequences. */}
      <Ring index={2} direction="cw" duration={75} registerDeploy={registerDeploy} registerSpin={registerSpin}>
        {circle(70, 0.3)}
        {circle(76, 0.18, LIGHT, 0.8, "1 4")}
        {circle(96, 0.22, DEEP)}
        <path className="chakra-detail" style={{ "--bo": 0.7 } as CSSProperties} d={microBinaryRing({ radius: 84, copies: 32, pattern: "0101", size: 5.6, spacing: 5.8 })} fill={DEEP} opacity={0.7} />
        <path className="chakra-detail" style={{ "--bo": 0.5 } as CSSProperties} d={microBinaryRing({ radius: 73, copies: 24, pattern: "1010", size: 4.6, spacing: 5.2, reverse: true })} fill={LIGHT} opacity={0.5} />
        <path className="chakra-detail" style={{ "--bo": 0.4 } as CSSProperties} d={ticksPath({ radius: 96, count: 40, length: 4 })} fill="none" stroke={LIGHT} strokeWidth={0.7} opacity={0.4} />
        <path className="chakra-detail" style={{ "--bo": 0.5 } as CSSProperties} d={dotsPath(93, 40, 0.9)} fill={RED} opacity={0.5} />
      </Ring>

      {/* 3 — Mandala geometry: overlapping polygons and radial spokes. */}
      <Ring index={3} direction="ccw" duration={95} registerDeploy={registerDeploy} registerSpin={registerSpin}>
        {circle(110, 0.18, DEEP)}
        {circle(134, 0.34)}
        {circle(122, 0.16, LIGHT, 0.8, "2 6")}
        <path className="chakra-detail" style={{ "--bo": 0.55 } as CSSProperties} d={petalsPath(130, 12, 15, -Math.PI / 2)} fill="none" stroke={RED} strokeWidth={0.9} opacity={0.55} />
        <path className="chakra-detail" style={{ "--bo": 0.38 } as CSSProperties} d={petalsPath(112, 12, 11, -Math.PI / 2 + Math.PI / 12)} fill="none" stroke={LIGHT} strokeWidth={0.8} opacity={0.38} />
        <path className="chakra-detail" style={{ "--bo": 0.45 } as CSSProperties} d={spokesPath(110, 134, 24, -Math.PI / 2)} fill="none" stroke={DEEP} strokeWidth={0.65} opacity={0.45} />
        <path className="chakra-detail" style={{ "--bo": 0.7 } as CSSProperties} d={diamondsPath(134, 12, 2.6, -Math.PI / 2)} fill={DEEP} opacity={0.7} />
        <path className="chakra-detail" style={{ "--bo": 0.42 } as CSSProperties} d={ticksPath({ radius: 110, count: 72, length: 18 })} fill="none" stroke={LIGHT} strokeWidth={0.6} opacity={0.42} />
      </Ring>

      {/* 4 — Circuit network: fine radial connections and nodes. */}
      <Ring index={4} direction="cw" duration={120} registerDeploy={registerDeploy} registerSpin={registerSpin}>
        {circle(174, 0.26)}
        {circle(158, 0.16, LIGHT, 0.8, "4 5")}
        <path className="chakra-detail" style={{ "--bo": 0.55 } as CSSProperties} d={starPath(12, 170, 146)} fill="none" stroke={DEEP} strokeWidth={0.75} opacity={0.55} />
        <path className="chakra-detail" style={{ "--bo": 0.45 } as CSSProperties} d={arcSegmentsPath(157, 48, 0.055)} fill="none" stroke={RED} strokeWidth={1.5} opacity={0.45} />
        <path className="chakra-detail" style={{ "--bo": 0.45 } as CSSProperties} d={ticksPath({ radius: 166, count: 48, length: 3.5 })} fill="none" stroke={LIGHT} strokeWidth={0.7} opacity={0.45} />
        <path className="chakra-detail" style={{ "--bo": 0.55 } as CSSProperties} d={ticksPath({ radius: 166, count: 12, length: 8 })} fill="none" stroke={DEEP} strokeWidth={1} opacity={0.55} />
        <path className="chakra-detail" style={{ "--bo": 0.6 } as CSSProperties} d={dotsPath(170, 12, 1.8, -Math.PI / 2)} fill={DEEP} opacity={0.6} />
        <path className="chakra-detail" style={{ "--bo": 0.45 } as CSSProperties} d={microBinaryRing({ radius: 151, copies: 24, pattern: "0011", size: 4.4, spacing: 5, reverse: true })} fill={LIGHT} opacity={0.45} />
      </Ring>

      {/* 5 — Micro-data ring: small binary, dots and short marks. */}
      <Ring index={5} direction="ccw" duration={55} registerDeploy={registerDeploy} registerSpin={registerSpin}>
        {circle(180, 0.24, DEEP)}
        {circle(210, 0.3)}
        {binaryArc({ radius: 195, count: 88, size: 11, opacity: 0.9, color: DEEP })}
        <path className="chakra-detail" style={{ "--bo": 0.7 } as CSSProperties} d={microBinaryRing({ radius: 205, copies: 32, pattern: "1100", size: 4.8, spacing: 5.6, reverse: true })} fill={RED} opacity={0.7} />
        <path className="chakra-detail" style={{ "--bo": 0.7 } as CSSProperties} d={diamondsPath(205, 32, 2.2)} fill={DEEP} opacity={0.7} />
        <path className="chakra-detail" style={{ "--bo": 0.42 } as CSSProperties} d={ticksPath({ radius: 210, count: 44, length: 5 })} fill="none" stroke={LIGHT} strokeWidth={0.7} opacity={0.42} />
        {cardinalSquares(195, 7, RED, 0.75)}
      </Ring>

      {/* 6 — Segmented mechanical encoder ring. */}
      <Ring index={6} direction="cw" duration={65} registerDeploy={registerDeploy} registerSpin={registerSpin}>
        {circle(222, 0.2, DEEP)}
        {circle(246, 0.16, LIGHT, 0.8, "1 5")}
        {circle(232, 0.24, RED, 1.8, "38 14 6 14")}
        {gearTeeth({ radius: 224, count: 64, width: 6, height: 9, opacity: 0.44, color: LIGHT })}
        <path className="chakra-detail" style={{ "--bo": 0.6 } as CSSProperties} d={circuitPath(233, 24)} fill="none" stroke={DEEP} strokeWidth={0.8} opacity={0.6} />
        <path className="chakra-detail" style={{ "--bo": 0.75 } as CSSProperties} d={dotsPath(248, 24, 1.3)} fill={DEEP} opacity={0.75} />
        <path className="chakra-detail" style={{ "--bo": 0.45 } as CSSProperties} d={spokesPath(232, 246, 24)} fill="none" stroke={LIGHT} strokeWidth={0.6} opacity={0.45} />
        <path className="chakra-detail" style={{ "--bo": 0.55 } as CSSProperties} d={crosshairsPath(244, 12, 2.6)} fill="none" stroke={RED} strokeWidth={0.7} opacity={0.55} />
      </Ring>

      {/* 7 — Binary information ring: radial ticks, micro binary and nodes. */}
      <Ring index={7} direction="ccw" duration={85} registerDeploy={registerDeploy} registerSpin={registerSpin}>
        {circle(268, 0.3, DEEP, 1, "1 9")}
        {circle(280, 0.2, LIGHT, 0.8, "2 7")}
        <path className="chakra-detail" style={{ "--bo": 0.55 } as CSSProperties} d={ticksPath({ radius: 262, count: 72, length: 4 })} fill="none" stroke={LIGHT} strokeWidth={0.6} opacity={0.55} />
        <path className="chakra-detail" style={{ "--bo": 0.65 } as CSSProperties} d={ticksPath({ radius: 258, count: 18, length: 9 })} fill="none" stroke={DEEP} strokeWidth={0.8} opacity={0.65} />
        <path className="chakra-detail" style={{ "--bo": 0.6 } as CSSProperties} d={dotsPath(268, 36, 1.5)} fill={RED} opacity={0.6} />
        <path className="chakra-detail" style={{ "--bo": 0.42 } as CSSProperties} d={spokesPath(262, 280, 12)} fill="none" stroke={RED} strokeWidth={0.6} opacity={0.42} />
        {orbitalNodes({ radius: 268, count: 30, dot: 2, opacity: 0.5 })}
        {circle(288, 0.24, DEEP)}
        {circle(322, 0.34)}
        {circle(304, 0.18, LIGHT, 0.8, "3 6")}
        <path className="chakra-detail" style={{ "--bo": 0.38 } as CSSProperties} d={arcSegmentsPath(300, 72, 0.035)} fill="none" stroke={RED} strokeWidth={1.6} opacity={0.38} />
        <path className="chakra-detail" style={{ "--bo": 0.32 } as CSSProperties} d={ticksPath({ radius: 290, count: 120, length: 26 })} fill="none" stroke={LIGHT} strokeWidth={0.55} opacity={0.32} />
        <path className="chakra-detail" style={{ "--bo": 0.42 } as CSSProperties} d={ticksPath({ radius: 290, count: 24, length: 38 })} fill="none" stroke={DEEP} strokeWidth={0.7} opacity={0.42} />
        <path className="chakra-detail" style={{ "--bo": 0.55 } as CSSProperties} d={microBinaryRing({ radius: 313, copies: 48, pattern: "0101", size: 4.2, spacing: 5, reverse: true })} fill={LIGHT} opacity={0.55} />
        <path className="chakra-detail" style={{ "--bo": 0.5 } as CSSProperties} d={dotsPath(322, 24, 1.2)} fill={DEEP} opacity={0.5} />
      </Ring>

      {/* 8 — Outer orbital boundary: small binary, delicate indicators, thin lines. */}
      <Ring index={8} direction="cw" duration={110} registerDeploy={registerDeploy} registerSpin={registerSpin}>
        {circle(338, 0.42, DEEP, 1)}
        {circle(360, 0.5, RED, 1)}
        {circle(352, 0.16, RED, 4, "220 40")}
        {circle(330, 0.16, LIGHT, 0.8, "1 4")}
        {binaryArc({ radius: 349, count: 120, size: 12, opacity: 0.82, reverse: true })}
        <path className="chakra-detail" style={{ "--bo": 0.52 } as CSSProperties} d={microBinaryRing({ radius: 333, copies: 56, pattern: "1010", size: 4.4, spacing: 5.2 })} fill={LIGHT} opacity={0.52} />
        <path className="chakra-detail" style={{ "--bo": 0.52 } as CSSProperties} d={crosshairsPath(360, 24, 3, 0)} fill="none" stroke={DEEP} strokeWidth={0.7} opacity={0.52} />
        <path className="chakra-detail" style={{ "--bo": 0.5 } as CSSProperties} d={diamondsPath(338, 24, 2.2)} fill={RED} opacity={0.5} />
        {cardinalSquares(360, 9, DEEP, 0.9)}
      </Ring>

      {/* Static crosshair axes, borrowed from the reference. */}
      <g ref={axesRef} style={{ opacity: 0 }} stroke={DEEP} strokeWidth={0.8}>
        <line x1={C} y1={24} x2={C} y2={92} />
        <line x1={C} y1={708} x2={C} y2={776} />
        <line x1={24} y1={C} x2={92} y2={C} />
        <line x1={708} y1={C} x2={776} y2={C} />
      </g>
    </svg>
  );
}
