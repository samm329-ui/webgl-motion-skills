# WebGL Motion Skills

A small, harness-neutral skill library for building premium animated landing pages. The first skill, **`origami-hero-system`**, reconstructs any supplied artwork as a WebGL particle sculpture inside a device frame, wrapped in a layered vector mandala, driven by one shared animation clock.

It is the distilled, reusable version of a production Next.js front end: particle assembly, mask-protected cursor interaction, nine-layer mandala deployment, seamless section dissolves, deliberate desktop/tablet/mobile compositions, reduced-motion support and a hardened hydration path. Swap the artwork, palette, fonts and copy — keep the architecture and motion.

## Contents

```
webgl-motion-skills/
├── skills/
│   └── origami-hero-system/
│       ├── SKILL.md              # the recipe: architecture, workflow, rules, QA
│       └── templates/            # verbatim reference implementation
│           ├── app/              # components, globals.css, layout, page, header, footer
│           └── scripts/          # image → particles/mask/occluder generator + CDP screenshot
├── install.ps1                   # Windows installer
├── install.sh                    # macOS/Linux installer
├── LICENSE                       # MIT
└── README.md
```

No binary assets are committed. The generator produces them from your source image.

## Install

### npx from GitHub (recommended — no npm account needed)

One terminal command, straight from this repository:

```bash
npx github:samm329-ui/webgl-motion-skills                          # all known locations
npx github:samm329-ui/webgl-motion-skills --claude --cursor --gemini
npx github:samm329-ui/webgl-motion-skills --target ./my-agent/skills
```

Or install it as a global command:

```bash
npm install -g github:samm329-ui/webgl-motion-skills
origami-hero-system --list
```

Run `npx github:samm329-ui/webgl-motion-skills --help` for all options and `--list` to print every known directory. Restart the agent after installing.

### Any harness

The skill is **not tied to a specific tool**. It is just a folder containing `SKILL.md` with standard `name` / `description` frontmatter, so it works with any coding agent or harness that reads skills from a directory. The CLI has defaults for the common ones, and `--target <dir>` covers everything else:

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

Some tools use "rules" rather than skills and change conventions between versions. Check that tool's docs for its skills/rules directory and pass it with `--target`; the folder itself is portable.

### Manual / without Node

Copy `skills/origami-hero-system` into any harness's skills directory:

```bash
git clone https://github.com/samm329-ui/webgl-motion-skills.git
cp -R webgl-motion-skills/skills/origami-hero-system ~/.config/opencode/skills/
```

Restart the agent/harness so it re-discovers the skill, then just ask for a variant — for example: *"Use `origami-hero-system` to build this hero with a teal crane artwork and a gold palette."*

## Quick start with a new visual

1. Drop your source image into the target project and point `SOURCE` at it in `templates/scripts/generate-particles.py`.
2. Edit the single `EDIT THIS BLOCK` config: crop region, stage centre, scale, palette, isolate thresholds, density blobs, particle count.
3. Run `python scripts/generate-particles.py`. It writes `*-particles.bin`, `*-mask.bin`, `*-occluder.png` and a preview PNG.
4. Copy the `templates/app` files into the project and apply the visual swap map in `SKILL.md`.
5. Verify at 390 / 768 / 1280 / 1600px with `scripts/cdp-screenshot.py`, then run the QA checklist in `SKILL.md`.

Requirements for the generated site: Node.js 20+, React 19, Next.js 16, Tailwind CSS v4; Python 3 with `numpy`, `Pillow`, `scipy` for the generator.

## License

MIT — see [LICENSE](LICENSE).
