#!/usr/bin/env bash
# Art Director installer. Every target is opt-in; nothing runs without an argument.
set -euo pipefail
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
NAME="art-director"

usage() {
  cat <<EOF
Art Director installer

  ./install.sh claude-code            link as a Claude Code skill   (~/.claude/skills/$NAME)
  ./install.sh claude-code-mcp        register the MCP server with Claude Code (user scope)
  ./install.sh cursor   <project>     copy the Cursor rule to   <project>/.cursor/rules/
  ./install.sh windsurf <project>     copy the rule to          <project>/.windsurf/rules/
  ./install.sh agents   <project>     append the rules to       <project>/AGENTS.md
  ./install.sh claude-md <project>    append the rules to       <project>/CLAUDE.md
  ./install.sh copilot  <project>     add                       <project>/.github/copilot-instructions.md
  ./install.sh zip                    build $NAME-skill.zip for claude.ai (Settings → Capabilities → Skills)
  ./install.sh mcp-config             print MCP JSON for Claude Desktop, Cursor, Windsurf and VS Code
  ./install.sh uninstall              remove the Claude Code skill link

Requires Node 18+ for the scanner, roller and MCP server.
EOF
}

need_project() { [ -n "${1:-}" ] && [ -d "$1" ] || { echo "error: give an existing project directory" >&2; exit 1; }; }
append_once() { # file, marker, source
  if [ -f "$1" ] && grep -q "$2" "$1"; then echo "already present in $1"; return; fi
  { [ -f "$1" ] && printf '\n\n'; cat "$3"; } >> "$1"; echo "appended to $1"
}

case "${1:-}" in
  claude-code)
    mkdir -p "$HOME/.claude/skills"
    target="$HOME/.claude/skills/$NAME"
    if [ -e "$target" ] && [ ! -L "$target" ]; then echo "error: $target exists and is not a link; not touching it" >&2; exit 1; fi
    ln -sfn "$DIR" "$target"
    echo "linked $target -> $DIR"
    echo "Claude Code will load it on web-design tasks. Remove with: ./install.sh uninstall"
    ;;
  uninstall)
    target="$HOME/.claude/skills/$NAME"
    if [ -L "$target" ]; then rm "$target"; echo "removed $target"; else echo "no link at $target"; fi
    ;;
  claude-code-mcp)
    command -v claude >/dev/null || { echo "error: the claude CLI is not on PATH" >&2; exit 1; }
    claude mcp add --scope user "$NAME" -- node "$DIR/mcp/server.mjs"
    ;;
  cursor)
    need_project "${2:-}"; mkdir -p "$2/.cursor/rules"
    cp "$DIR/integrations/cursor/art-director.mdc" "$2/.cursor/rules/"; echo "wrote $2/.cursor/rules/art-director.mdc"
    ;;
  windsurf)
    need_project "${2:-}"; mkdir -p "$2/.windsurf/rules"
    cp "$DIR/integrations/windsurf-rules.md" "$2/.windsurf/rules/art-director.md"; echo "wrote $2/.windsurf/rules/art-director.md"
    ;;
  agents)    need_project "${2:-}"; append_once "$2/AGENTS.md" "Art Director rules" "$DIR/integrations/AGENTS.md" ;;
  claude-md) need_project "${2:-}"; append_once "$2/CLAUDE.md" "Art Director: web design rules" "$DIR/integrations/CLAUDE.md" ;;
  copilot)   need_project "${2:-}"; mkdir -p "$2/.github"; append_once "$2/.github/copilot-instructions.md" "Art Director: web design rules" "$DIR/integrations/copilot-instructions.md" ;;
  zip)
    out="$DIR/$NAME-skill.zip"; rm -f "$out"
    (cd "$DIR/.." && zip -qr "$out" "$(basename "$DIR")" -x "*/.git/*" "*/examples/screenshots/*" "*/site/*" "*.zip" "*/node_modules/*" "*/.DS_Store" "*/.vercel/*" "*/vercel.json" "*/.vercelignore" "*/.gitignore")
    echo "built $out ($(du -h "$out" | cut -f1)). Upload it in claude.ai → Settings → Capabilities → Skills."
    ;;
  mcp-config)
    cat <<EOF
Claude Desktop (claude_desktop_config.json), Cursor (~/.cursor/mcp.json), Windsurf (~/.codeium/windsurf/mcp_config.json):
{
  "mcpServers": {
    "$NAME": { "command": "node", "args": ["$DIR/mcp/server.mjs"] }
  }
}

VS Code (.vscode/mcp.json):
{
  "servers": {
    "$NAME": { "type": "stdio", "command": "node", "args": ["$DIR/mcp/server.mjs"] }
  }
}

Claude Code:
  claude mcp add --scope user $NAME -- node "$DIR/mcp/server.mjs"
EOF
    ;;
  *) usage ;;
esac
