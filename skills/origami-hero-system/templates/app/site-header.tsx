"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { easeOutBack, heroTimeline } from "./components/hero-timeline";

// The navigation uses the same deployment model as the chakra and hero copy:
// one shared clock, per-element stagger and the same spring settle.
const START = 0;
const GROUPS = [
  { delay: 0.00, duration: 1.10, overshoot: 0.80, lift: 8 }, // brand
  { delay: 0.08, duration: 1.05, overshoot: 0.75, lift: 7 }, // Genesis
  { delay: 0.14, duration: 1.05, overshoot: 0.75, lift: 7 }, // What we're after
  { delay: 0.20, duration: 1.10, overshoot: 0.70, lift: 7 }, // repo link
];

export default function SiteHeader() {
  const items = useRef<Array<HTMLElement | null>>([]);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const apply = (elapsed: number) => {
      for (let i = 0; i < GROUPS.length; i++) {
        const el = items.current[i];
        if (!el) continue;
        const cfg = GROUPS[i];
        const progress = reduced
          ? 1
          : Math.min(1, Math.max(0, (elapsed - START - cfg.delay) / cfg.duration));

        if (progress <= 0) {
          el.style.opacity = "0";
          el.style.transform = `translateY(${cfg.lift}px) scale(0.98)`;
          continue;
        }

        const eased = easeOutBack(progress, cfg.overshoot);
        const scale = 0.98 + 0.02 * Math.max(0, eased) + Math.max(0, eased - 1) * 0.15;
        const y = cfg.lift * (1 - eased);
        el.style.transform = `translateY(${y.toFixed(2)}px) scale(${scale.toFixed(4)})`;
        el.style.opacity = String(Math.min(1, progress / 0.60) ** 1.15);
      }
    };

    apply(0);
    const unsubscribe = heroTimeline.subscribe((elapsed) => apply(elapsed));
    return unsubscribe;
  }, []);

  const register = (index: number, el: HTMLElement | null) => {
    items.current[index] = el;
  };

  // Hidden in the server HTML as well, so the navigation never flashes before
  // hydration starts the shared reveal clock.
  const hidden = (index: number) => ({
    opacity: 0,
    transform: `translateY(${GROUPS[index].lift}px) scale(0.98)`,
  });

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link
          ref={(el) => register(0, el)}
          href="/"
          className="brand nav-reveal-item"
          aria-label="Nirvana Computers home"
          style={hidden(0)}
        >
          <Image src="/logos/chakra-shield.svg" alt="" width={34} height={34} priority />
          <span>NIRVANA COMPUTERS</span>
        </Link>
        <nav
          id="primary-nav"
          aria-label="Primary"
          className={menuOpen ? "primary-nav primary-nav--open" : "primary-nav"}
        >
          <a ref={(el) => register(1, el)} className="nav-reveal-item" href="#genesis" style={hidden(1)}>
            Genesis
          </a>
          <a ref={(el) => register(2, el)} className="nav-secondary nav-reveal-item" href="#idea" style={hidden(2)}>
            What we&apos;re after
          </a>
          <a
            ref={(el) => register(3, el)}
            className="repo-link nav-reveal-item"
            href="https://github.com/nirvanacp/genesis"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="nirvanacp/genesis on GitHub (opens in a new tab)"
            style={hidden(3)}
          >
            <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true">
              <path d="M12 .75a11.25 11.25 0 0 0-3.558 21.923c.563.104.768-.244.768-.543 0-.267-.01-.974-.015-1.912-3.13.68-3.79-1.51-3.79-1.51-.512-1.3-1.25-1.646-1.25-1.646-1.022-.699.077-.685.077-.685 1.13.08 1.725 1.16 1.725 1.16 1.005 1.722 2.636 1.224 3.278.936.102-.728.393-1.224.715-1.506-2.499-.284-5.126-1.25-5.126-5.566 0-1.23.44-2.233 1.16-3.02-.116-.284-.503-1.43.11-2.98 0 0 .945-.302 3.094 1.154a10.79 10.79 0 0 1 5.624 0c2.148-1.456 3.092-1.154 3.092-1.154.614 1.55.227 2.696.111 2.98.722.787 1.16 1.79 1.16 3.02 0 4.327-2.631 5.28-5.138 5.558.404.35.764 1.043.764 2.102 0 1.518-.014 2.743-.014 3.115 0 .302.202.653.774.542A11.25 11.25 0 0 0 12 .75Z" />
            </svg>
            <span>nirvanacp/genesis</span>
          </a>
        </nav>
        <button
          type="button"
          className="nav-toggle"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="primary-nav"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
          <span />
        </button>
      </div>
    </header>
  );
}
