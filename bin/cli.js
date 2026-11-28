#!/usr/bin/env node
"use strict";

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const SKILL_NAME = "origami-hero-system";
const PACKAGE_ROOT = path.resolve(__dirname, "..");
const SOURCE = path.join(PACKAGE_ROOT, "skills", SKILL_NAME);

// Default install locations. These are conventions, not requirements: any
// harness can be targeted with --target <dir>.
const HARNESS_DIRS = {
  opencode: path.join(os.homedir(), ".config", "opencode", "skills"),
  claude: path.join(os.homedir(), ".claude", "skills"),
  codex: path.join(os.homedir(), ".codex", "skills"),
  cursor: path.join(os.homedir(), ".cursor", "skills"),
  gemini: path.join(os.homedir(), ".gemini", "skills"),
  qwen: path.join(os.homedir(), ".qwen", "skills"),
  antigravity: path.join(os.homedir(), ".antigravity", "skills"),
  windsurf: path.join(os.homedir(), ".windsurf", "skills"),
  cline: path.join(os.homedir(), ".cline", "skills"),
  qoder: path.join(os.homedir(), ".qoder", "skills"),
};

function help() {
  console.log(`origami-hero-system

Usage:
  npx origami-hero-system [options]
  origami-hero-system [options]        (after npm i -g origami-hero-system)

Options:
  --all             Install to every known harness directory (default)
  --<harness>       Install to one or more: ${Object.keys(HARNESS_DIRS).join(", ")}
  --target <dir>    Install to any other harness's skills directory
  --list            Print all known directories without copying
  -h, --help        Show this help

Examples:
  npx github:samm329-ui/webgl-motion-skills
  npx github:samm329-ui/webgl-motion-skills --claude --cursor --gemini
  npx github:samm329-ui/webgl-motion-skills --target ./my-agent/skills
`);
}

function parse(argv) {
  const opts = { harnesses: [], target: null, list: false, help: false };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    switch (arg) {
      case "-h":
      case "--help":
        opts.help = true;
        break;
      case "--list":
        opts.list = true;
        break;
      case "--all":
        opts.harnesses.push(...Object.keys(HARNESS_DIRS));
        break;
      case "--target":
        opts.target = argv[++i];
        if (!opts.target) throw new Error("--target needs a directory path");
        break;
      default:
        if (arg.startsWith("--") && HARNESS_DIRS[arg.slice(2)]) {
          opts.harnesses.push(arg.slice(2));
        } else {
          throw new Error(`Unknown option: ${arg} (try --help)`);
        }
    }
  }

  if (!opts.harnesses.length && !opts.target) {
    opts.harnesses = Object.keys(HARNESS_DIRS);
  }
  opts.harnesses = [...new Set(opts.harnesses)];
  return opts;
}

function main() {
  const opts = parse(process.argv.slice(2));
  if (opts.help) return help();

  if (!fs.existsSync(path.join(SOURCE, "SKILL.md"))) {
    throw new Error(`Skill files missing from package: ${SOURCE}`);
  }

  const targets = opts.harnesses.map((name) => ({
    name,
    dir: HARNESS_DIRS[name],
  }));
  if (opts.target) {
    targets.push({ name: "custom", dir: path.resolve(opts.target) });
  }

  if (opts.list) {
    for (const target of targets) console.log(`${target.name}: ${target.dir}`);
    return;
  }

  for (const target of targets) {
    fs.mkdirSync(target.dir, { recursive: true });
    const destination = path.join(target.dir, SKILL_NAME);
    fs.cpSync(SOURCE, destination, { recursive: true, force: true });
    console.log(`Installed ${SKILL_NAME} -> ${destination}`);
  }

  console.log("Restart your coding agent so it re-discovers the skill.");
}

try {
  main();
} catch (error) {
  console.error(`origami-hero-system: ${error.message}`);
  process.exit(1);
}
