#!/usr/bin/env node
"use strict";

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const SKILL_NAME = "origami-hero-system";
const PACKAGE_ROOT = path.resolve(__dirname, "..");
const SOURCE = path.join(PACKAGE_ROOT, "skills", SKILL_NAME);

const HARNESS_DIRS = {
  opencode: path.join(os.homedir(), ".config", "opencode", "skills"),
  claude: path.join(os.homedir(), ".claude", "skills"),
  codex: path.join(os.homedir(), ".codex", "skills"),
};

function help() {
  console.log(`origami-hero-system

Usage:
  npx origami-hero-system [options]
  origami-hero-system [options]        (after npm i -g origami-hero-system)

Options:
  --all             Install to every detected harness (default)
  --opencode        Install to ~/.config/opencode/skills
  --claude          Install to ~/.claude/skills
  --codex           Install to ~/.codex/skills
  --target <dir>    Install to a custom skills directory
  --list            Print the detected directories without copying
  -h, --help        Show this help

Examples:
  npx origami-hero-system
  npx origami-hero-system --claude --codex
  npx origami-hero-system --target ./my-agent/skills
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
      case "--opencode":
      case "--claude":
      case "--codex":
        opts.harnesses.push(arg.slice(2));
        break;
      case "--target":
        opts.target = argv[++i];
        if (!opts.target) throw new Error("--target needs a directory path");
        break;
      default:
        throw new Error(`Unknown option: ${arg} (try --help)`);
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
