"use client";

import { useEffect, useRef } from "react";
import { easeOutBack, heroTimeline } from "./hero-timeline";
import { AndroidIcon, GitHubIcon } from "./icons";

/**
 * The hero copy uses the same deployment model as the chakra rings: each
 * element has its own delay, duration, overshoot and lift, and all of them are
 * driven by the shared hero clock. No independent timers and no React state
 * updates per frame — transforms and opacity are written straight to the DOM.
 */

type GroupConfig = {
  delay: number;
  duration: number;
  overshoot: number;
  lift: number;
};

const TEXT_START = 0; // begins with the particles and the chakra

// Durations track the ~1.6s particle formation so the copy and the sculpture
// resolve together instead of the text finishing long before the figure.
const GROUPS: GroupConfig[] = [
  { delay: 0.00, duration: 1.10, overshoot: 0.95, lift: 12 }, // eyebrow
  { delay: 0.10, duration: 1.25, overshoot: 1.05, lift: 18 }, // headline
  { delay: 0.22, duration: 1.20, overshoot: 0.90, lift: 14 }, // copy
  { delay: 0.36, duration: 1.15, overshoot: 0.85, lift: 12 }, // actions
];

export default function HeroTextReveal() {
  const items = useRef<Array<HTMLElement | null>>([]);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const apply = (elapsed: number) => {
      for (let i = 0; i < GROUPS.length; i++) {
        const el = items.current[i];
        if (!el) continue;
        const cfg = GROUPS[i];
        const progress = reduced
          ? 1
          : Math.min(1, Math.max(0, (elapsed - TEXT_START - cfg.delay) / cfg.duration));

        if (progress <= 0) {
          el.style.opacity = "0";
          el.style.transform = `translateY(${cfg.lift}px) scale(0.97)`;
          continue;
        }

        const eased = easeOutBack(progress, cfg.overshoot);
        // A restrained overshoot past the final position, matching the rings.
        const scale = 0.97 + 0.03 * Math.max(0, eased) + Math.max(0, eased - 1) * 0.20;
        const y = cfg.lift * (1 - eased);
        el.style.transform = `translateY(${y.toFixed(2)}px) scale(${scale.toFixed(4)})`;
        el.style.opacity = String(Math.min(1, progress / 0.65) ** 1.15);
      }
    };

    apply(0);
    const unsubscribe = heroTimeline.subscribe((elapsed) => apply(elapsed));
    return unsubscribe;
  }, []);

  const register = (index: number, el: HTMLElement | null) => {
    items.current[index] = el;
  };

  // Render hidden on the server too. Without this the published HTML is
  // visible, hydration sets it to 0 and the copy flashes before it reveals.
  const hidden = (index: number) => ({
    opacity: 0,
    transform: `translateY(${GROUPS[index].lift}px) scale(0.97)`,
  });

  return (
    <div className="hero-content">
      <p ref={(el) => register(0, el)} className="hero-eyebrow hero-reveal-item" style={hidden(0)}>
        TRULY PERSONAL COMPUTING
      </p>
      <h1 ref={(el) => register(1, el)} id="hero-heading" className="hero-title hero-reveal-item" style={hidden(1)}>
        Take control of the code
        <br />
        that runs your life
      </h1>
      <p ref={(el) => register(2, el)} className="hero-copy hero-reveal-item" style={hidden(2)}>
        A personal computer should answer to you. Nirvana is building a daily driver you can
        shape, inspect and own — with useful automation that works on your terms.
      </p>
      <div ref={(el) => register(3, el)} className="hero-actions hero-reveal-item" style={hidden(3)}>
        <a className="btn btn-fill" href="#genesis">
          <AndroidIcon />
          <span>Discover Genesis</span>
        </a>
        <a
          className="btn btn-line"
          href="https://github.com/nirvanacp/genesis"
          target="_blank"
          rel="noopener noreferrer"
        >
          <GitHubIcon size={17} />
          <span>View the code</span>
        </a>
      </div>
    </div>
  );
}
