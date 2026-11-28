import Image from "next/image";

/** A quiet field of dots displaced into intersecting sine waves. */
function ParticleWave() {
  const rows = 7;
  const cols = 72;
  const dots = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * 23;
      const y = 70 + r * 15 + Math.sin(c * 0.2 + r * 0.42) * (9 + r * 1.5);
      const opacity =
        (0.10 + 0.18 * (1 - r / rows)) *
        (0.45 + 0.55 * (0.5 + 0.5 * Math.sin(c * 0.11 + r * 0.7)));
      dots.push(
        <circle key={`${r}-${c}`} cx={x} cy={y} r={1.7} fill="#ffffff" opacity={opacity.toFixed(3)} />,
      );
    }
  }
  const waveLines = Array.from({ length: 4 }, (_, i) => {
    let d = "";
    for (let x = 0; x <= 1650; x += 25) {
      const y = 96 + i * 22 + Math.sin(x * 0.011 + i * 0.85) * (16 + i * 3);
      d += `${x === 0 ? "M" : "L"}${x} ${y.toFixed(1)} `;
    }
    return <path key={i} d={d.trim()} fill="none" stroke="#ffffff" strokeWidth={0.7} opacity={0.035 + i * 0.008} />;
  });
  return (
    <svg className="footer-wave" viewBox="0 0 1650 240" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      {waveLines}
      {dots}
    </svg>
  );
}

export default function SiteFooter() {
  return (
    <footer className="site-footer mt-auto text-white">
      <ParticleWave />
      <div className="shell relative z-10 flex flex-col items-center justify-between gap-5 py-[4.5rem] sm:flex-row">
        <div className="flex items-center gap-3">
          <Image src="/logos/chakra-shield-white.svg" alt="" width={48} height={48} />
          <p className="text-xs sm:text-sm">© 2026 Nirvana Computers</p>
        </div>
        <div className="flex items-center gap-5" aria-label="Social media">
          <a href="https://x.com/nirvanacp" target="_blank" rel="noopener noreferrer" className="text-white focus-visible:outline-white" aria-label="X (opens in a new tab)">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-4.9-7.5L5.4 22H2.3l7.5-8.6L1.9 2h6.5l4.5 6.9L18.9 2Zm-1.1 18h1.7L7.4 3.9H5.6L17.8 20Z" /></svg>
          </a>
          <a href="https://github.com/nirvanacp" target="_blank" rel="noopener noreferrer" className="text-white focus-visible:outline-white" aria-label="GitHub (opens in a new tab)">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M12 .75a11.25 11.25 0 0 0-3.558 21.923c.563.104.768-.244.768-.543 0-.267-.01-.974-.015-1.912-3.13.68-3.79-1.51-3.79-1.51-.512-1.3-1.25-1.646-1.25-1.646-1.022-.699.077-.685.077-.685 1.13.08 1.725 1.16 1.725 1.16 1.005 1.722 2.636 1.224 3.278.936.102-.728.393-1.224.715-1.506-2.499-.284-5.126-1.25-5.126-5.566 0-1.23.44-2.233 1.16-3.02-.116-.284-.503-1.43.11-2.98 0 0 .945-.302 3.094 1.154a10.79 10.79 0 0 1 5.624 0c2.148-1.456 3.092-1.154 3.092-1.154.614 1.55.227 2.696.111 2.98.722.787 1.16 1.79 1.16 3.02 0 4.327-2.631 5.28-5.138 5.558.404.35.764 1.043.764 2.102 0 1.518-.014 2.743-.014 3.115 0 .302.202.653.774.542A11.25 11.25 0 0 0 12 .75Z" /></svg>
          </a>
          <a href="https://www.linkedin.com/company/nirvanacomputers/" target="_blank" rel="noopener noreferrer" className="text-white focus-visible:outline-white" aria-label="LinkedIn (opens in a new tab)">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M20.45 2H3.55A1.55 1.55 0 0 0 2 3.55v16.9C2 21.31 2.69 22 3.55 22h16.9c.86 0 1.55-.69 1.55-1.55V3.55c0-.86-.69-1.55-1.55-1.55ZM7.93 19H4.96V9.46h2.97V19ZM6.45 8.16a1.72 1.72 0 1 1 0-3.44 1.72 1.72 0 0 1 0 3.44ZM19 19h-2.97v-4.64c0-1.11-.02-2.54-1.55-2.54-1.55 0-1.79 1.21-1.79 2.46V19H9.72V9.46h2.85v1.3h.04c.4-.75 1.37-1.55 2.81-1.55 3 0 3.58 1.97 3.58 4.53V19Z" /></svg>
          </a>
          <a href="https://www.youtube.com/@nirvanacomputers" target="_blank" rel="noopener noreferrer" className="text-white focus-visible:outline-white" aria-label="YouTube (opens in a new tab)">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" /></svg>
          </a>
        </div>
      </div>
    </footer>
  );
}
