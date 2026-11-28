#!/usr/bin/env bash
set -euo pipefail

HARNESS="${1:-all}"
TARGET="${2:-}"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILL="$ROOT/skills/origami-hero-system"

if [ ! -d "$SKILL" ]; then
  echo "Skill folder not found: $SKILL" >&2
  exit 1
fi

case "$HARNESS" in
  opencode)    dirs=("$HOME/.config/opencode/skills") ;;
  claude)      dirs=("$HOME/.claude/skills") ;;
  codex)       dirs=("$HOME/.codex/skills") ;;
  cursor)      dirs=("$HOME/.cursor/skills") ;;
  gemini)      dirs=("$HOME/.gemini/skills") ;;
  qwen)        dirs=("$HOME/.qwen/skills") ;;
  antigravity) dirs=("$HOME/.antigravity/skills") ;;
  windsurf)    dirs=("$HOME/.windsurf/skills") ;;
  cline)       dirs=("$HOME/.cline/skills") ;;
  qoder)       dirs=("$HOME/.qoder/skills") ;;
  all)         dirs=("$HOME/.config/opencode/skills" "$HOME/.claude/skills" "$HOME/.codex/skills" "$HOME/.cursor/skills" "$HOME/.gemini/skills" "$HOME/.qwen/skills" "$HOME/.antigravity/skills" "$HOME/.windsurf/skills" "$HOME/.cline/skills" "$HOME/.qoder/skills") ;;
  *)
    echo "Usage: ./install.sh [opencode|claude|codex|cursor|gemini|qwen|antigravity|windsurf|cline|qoder|all] [target-dir]" >&2
    exit 1
    ;;
esac

for dir in "${dirs[@]}"; do
  mkdir -p "$dir"
  cp -R "$SKILL" "$dir/"
  echo "Installed -> $dir/origami-hero-system"
done

if [ -n "$TARGET" ]; then
  mkdir -p "$TARGET"
  cp -R "$SKILL" "$TARGET/"
  echo "Installed -> $TARGET/origami-hero-system"
fi

echo "Restart your coding agent so it re-discovers the skill."
