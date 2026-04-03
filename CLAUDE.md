# OpenClaude — Project Context

## What Is This

OpenClaude is a public, open-source toolkit that turns any PC into a remotely controlled machine using **Claude Code CLI + Discord**. The user talks to Claude via Discord from any device (phone, laptop, tablet), and Claude executes everything on the target PC — files, shell commands, screenshots, mouse, keyboard.

It's positioned as an alternative to OpenClaw (OpenAI's computer use tool), but using your existing Claude Code subscription with no additional API token costs.

## Why It Exists

Most "AI computer use" tools require expensive API tokens and complex setup. OpenClaude proves you can achieve the same result with:
- A Claude Code subscription (any plan)
- A Discord bridge (free)
- ~250 lines of JavaScript

The project also packages the context/memory architecture we developed — a layered system that gives Claude persistent memory across sessions and machines, something no other tool offers out of the box.

## Architecture

```
User (Discord, any device)
  → Discord Bridge (Node.js, target PC)
    → Claude Code CLI (claude -p, bypassPermissions)
      → Target PC (full control)
```

The bridge is a **thin passthrough** — it passes Discord messages to Claude CLI via stdin and sends Claude's responses back. All intelligence lives in Claude Code. The system prompt gives Claude knowledge of PC control commands (screenshots via PowerShell, mouse/keyboard via Win32 APIs).

## Repo Structure

```
bridge/         → Discord bridge (index.js) — passthrough between Discord and Claude CLI
prompts/        → System prompt + PC control capabilities reference
context/        → CLAUDE.md template, modular rules, memory system with types
arc/            → The Arc — portable context system for bootstrapping new machines
sync/           → Multi-PC synchronization strategies
docs/           → Detailed architecture, setup guides, deep dives
```

## Key Concepts

- **Channel = Project** — Each Discord channel maps to a project directory. Sessions persist per channel.
- **Screenshots** — PowerShell captures the screen, Claude includes `[SCREENSHOT:path]` in responses, bridge sends as Discord image attachments.
- **Mouse/Keyboard** — PowerShell .NET interop (`System.Windows.Forms`) and Win32 API (`user32.dll`) for input simulation.
- **Memory System** — 4 layers: CLAUDE.md (global config) → Rules (modular, per-language) → Memory (persistent observations with types: user/feedback/project/reference) → Arc (portable context snapshots).
- **Sync Log** — `#sync-log` Discord channel receives automatic activity logs for cross-machine awareness.

## Tech Stack

- **Bridge:** Node.js + discord.js (ES modules)
- **AI:** Claude Code CLI (`claude -p --output-format json --permission-mode bypassPermissions`)
- **PC Control:** PowerShell + .NET assemblies + Win32 API
- **Config:** Environment variables via dotenv

## When Contributing or Modifying

- No credentials or real paths in code — everything through `.env` and `{{placeholders}}` in prompts
- System prompt uses template variables: `{{PROJECTS_DIR}}`, `{{DATA_DIR}}`, `{{SCREENSHOTS_DIR}}`
- Bridge is intentionally simple (~250 lines) — resist adding complexity
- All docs are standalone — each can be read independently
- Memory system inspired by [Engram](https://github.com/Gentleman-Programming/engram) but uses plain markdown (zero dependencies)

## Author

Built by [@theboyplunger0x](https://github.com/theboyplunger0x) + Claude.
