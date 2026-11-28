<div align="center">

<img src="docs/preview.png" alt="Origami Hero System — a WebGL particle sculpture inside a device frame, wrapped in a layered mandala" width="100%" />

# Origami Hero System

**Turn any artwork into a living WebGL hero. One skill. Any coding agent.**

[![License: MIT](https://img.shields.io/badge/License-MIT-crimson.svg)](LICENSE)
[![Install](https://img.shields.io/badge/install-npx%20github-2ea44f.svg)](#install)
[![Node](https://img.shields.io/badge/node-%3E%3D18-brightgreen.svg)](https://nodejs.org)
[![Next.js](https://img.shields.io/badge/Next.js-16-black.svg)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-61dafb.svg)](https://react.dev)
[![Tailwind](https://img.shields.io/badge/Tailwind-v4-38bdf8.svg)](https://tailwindcss.com)
[![Platforms](https://img.shields.io/badge/platforms-Windows%20%7C%20macOS%20%7C%20Linux-lightgrey.svg)](#works-everywhere)
[![Agents](https://img.shields.io/badge/agents-10%2B-orange.svg)](#works-everywhere)
[![PRs](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](#contributing)

</div>

A production-grade, harness-neutral coding-agent skill distilled from a real landing page rebuild. Drop in a source image, change the palette and copy, and get the **same premium motion system** — particle assembly, a nine-layer mandala, a device-frame reveal, seamless section dissolves and a hardened hydration path — without rebuilding the architecture.

## ✨ What makes it different

- **One clock, zero jank** — a single `requestAnimationFrame` publisher drives the particles, mandala, navigation and copy. No React state per frame, no layout reads inside the loop, and a ~10fps idle after settling.
- **Any artwork** — a Python pipeline turns one image into a particle binary, a silhouette mask and an occluder, all aligned to the same WebGL stage.
- **Mask-protected interaction** — cursor repulsion is blocked inside the figure's silhouette, so the sculpture never dissolves into noise.
- **Nine independently unfolding rings** — each mandala layer deploys with its own spring and wakes into rotation partway through, on nested transform groups.
- **Seamless by design** — exact-background dissolves, a left-to-right device wipe, tints that arrive with the card, and section bridges that hide every boundary.
- **Responsive compositions** — deliberate layouts for ≥1400, 901–1400, 700–900, <700, <767 and <479px, including an accessible hamburger menu.
- **Accessible and safe** — reduced-motion final state, no-script fallback, and a `beforeInteractive` hydration guard for extension-injected attributes.
- **Works with your agent** — plain `SKILL.md` frontmatter; no proprietary plugin format.

## 📦 Install

No npm account, no publishing, no login — straight from this repo:

```bash
npx github:samm329-ui/webgl-motion-skills                          # all known locations
npx github:samm329-ui/webgl-motion-skills --claude --cursor --gemini
npx github:samm329-ui/webgl-motion-skills --target ./my-agent/skills
```

Or as a permanent command:

```bash
npm install -g github:samm329-ui/webgl-motion-skills
origami-hero-system --list
```

`--help` lists all options; `--list` prints every known directory. Restart your agent after installing.

## 🤖 Works everywhere

The skill is a folder containing `SKILL.md` with standard `name` / `description` frontmatter. It isn't tied to a specific tool — the CLI only supplies convenient defaults:

| Harness | Default directory |
|---|---|
| OpenCode | `~/.config/opencode/skills/` |
| Claude Code | `~/.claude/skills/` |
| Codex CLI | `~/.codex/skills/` |
| Cursor | `~/.cursor/skills/` |
| Gemini CLI | `~/.gemini/skills/` |
| Qwen Code | `~/.qwen/skills/` |
| Antigravity | `~/.antigravity/skills/` |
| Windsurf | `~/.windsurf/skills/` |
| Cline | `~/.cline/skills/` |
| Qoder | `~/.qoder/skills/` |
| DeepSeek / T3 Code / WorkBuddy / anything else | `--target <their skills dir>` |

Some tools use "rules" rather than skills and change conventions between versions. Check that tool's docs and pass its folder with `--target` — the skill folder itself is portable.

Manual install, no Node required:

```bash
git clone https://github.com/samm329-ui/webgl-motion-skills.git
cp -R webgl-motion-skills/skills/origami-hero-system ~/.config/opencode/skills/
```

## 🧠 What's inside

```
webgl-motion-skills/
├── skills/origami-hero-system/
│   ├── SKILL.md                  # architecture, workflow, swap map, rules, QA
│   └── templates/                # verbatim production reference
│       ├── app/                  # 10 source files (hero, mandala, CSS, layout, page, header, footer)
│       └── scripts/              # image → particles/mask/occluder + CDP screenshot
├── docs/preview.png              # the composition this system produces
├── install.ps1 / install.sh      # no-Node installers
├── package.json / bin/cli.js     # npx installer
├── LICENSE
└── README.md
```

No binary art assets are committed — the generator creates them from your source image.

## 🚀 Make a new visual in five steps

1. Drop your artwork into the project and point `SOURCE` at it in `generate-particles.py`.
2. Edit the single `EDIT THIS BLOCK` config: crop, stage centre, scale, palette, isolate thresholds, density blobs, particle count.
3. Run `python scripts/generate-particles.py` → `*-particles.bin`, `*-mask.bin`, `*-occluder.png` and a preview.
4. Copy `templates/app` into the project and apply the swap map in `SKILL.md`.
5. Check 390 / 768 / 1280 / 1600px with the CDP helper and run the QA checklist in `SKILL.md`.

Requirements: Node.js 20+, React 19, Next.js 16, Tailwind CSS v4; Python 3 with `numpy`, `Pillow`, `scipy` for generation.

## 🎛 Swap map

| Change | Where |
|---|---|
| Artwork | generator config + generated binaries |
| Palette | `PALETTE` in generator, shader colour, `--cardinal*` CSS tokens |
| Mandala motif | `RED` / `DEEP` / `LIGHT` / `BINARY` / `RINGS` in `binary-chakra.tsx` |
| Device styling | `--screen-bg`, bezel border, `--phone-radius` |
| Typography | fonts in `layout.tsx`, `--font-site` / `--font-display` |
| Copy | `page.tsx`, `hero-text-reveal.tsx`, `site-header.tsx` |
| Timing | `RINGS`, `GROUPS`, `ASSEMBLY_SECONDS`, `SETTLE_SECONDS` |

## ✅ Quality bar

`npm run build` and lint clean; no horizontal overflow at any width; no white rectangle on first paint; no seam between hero and next section; copy never overlaps the device; both CTAs fit at 390px; JS-disabled and reduced-motion paths show the finished state. The full checklist lives in `SKILL.md`.

## 🤝 Contributing

Issues and pull requests are welcome — especially new presets, harness paths, visual variants and fixes. Keep changes focused, preserve the motion architecture, and add a preview if you add a new look.

## 📄 License

[MIT](LICENSE) © 2026 samm329-ui. Use it, change it, ship it.
