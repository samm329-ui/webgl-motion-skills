#!/usr/bin/env bash
set -euo pipefail

HARNESS="${1:-all}"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILL="$ROOT/skills/origami-hero-system"

if [ ! -d "$SKILL" ]; then
  echo "Skill folder not found: $SKILL" >&2
  exit 1
fi

case "$HARNESS" in
  opencode) dirs=("$HOME/.config/opencode/skills") ;;
  claude)   dirs=("$HOME/.claude/skills") ;;
  codex)    dirs=("$HOME/.codex/skills") ;;
  all)      dirs=("$HOME/.config/opencode/skills" "$HOME/.claude/skills" "$HOME/.codex/skills") ;;
  *)
    echo "Usage: ./install.sh [opencode|claude|codex|all]" >&2
    exit 1
    ;;
esac

for dir in "${dirs[@]}"; do
  mkdir -p "$dir"
  cp -R "$SKILL" "$dir/"
  echo "Installed -> $dir/origami-hero-system"
done

echo "Restart your coding agent so it re-discovers the skill."
