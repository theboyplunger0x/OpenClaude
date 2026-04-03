# OpenClaude

**Full computer control with your Claude Code subscription. No API tokens. No extra spending.**

OpenClaude turns any PC into a remotely controlled machine using Claude Code CLI + Discord as the interface. You talk to Claude from your phone or another computer, and it executes everything — files, commands, screenshots, mouse, keyboard — on the target machine.

Think of it as [OpenClaw](https://github.com/openclaw/openclaw) but for Claude. You don't need to pay for API tokens on top of your subscription — your existing Claude Code plan is all you need.

---

## What Can It Do?

| Capability | How |
|---|---|
| **Execute any command** | Bash, PowerShell, any CLI tool |
| **Create/edit/delete files** | Full filesystem access |
| **Take screenshots** | PowerShell screen capture, sent as Discord images |
| **Control the mouse** | Move cursor, left/right click at any coordinates |
| **Control the keyboard** | Type text, send shortcuts (Ctrl+C, Alt+Tab, etc.) |
| **Open files/URLs/apps** | Launch anything installed on the machine |
| **Persistent sessions** | Each Discord channel maintains its own Claude session |
| **Multi-project** | One channel per project, auto-created from folders |
| **Cross-session memory** | Context and learnings persist between conversations |
| **Multi-PC sync** | Control multiple machines from one Discord server |

---

## Architecture

```
You (phone/laptop)
    |
    v
Discord (any device)
    |
    v
Discord Bridge (Node.js on target PC)
    |
    v
Claude Code CLI (--permission-mode bypassPermissions)
    |
    v
Target PC (full control: files, shell, mouse, keyboard, screen)
```

**The key insight:** Claude Code CLI can run in non-interactive mode (`claude -p`), accepting prompts via stdin and returning structured JSON output. The Discord bridge is just a thin passthrough that forwards your messages to Claude and sends back the responses. Claude does all the heavy lifting.

---

## Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) v20+
- [Claude Code CLI](https://docs.anthropic.com/en/docs/claude-code) installed and authenticated
- A Discord account and a server you own

### 1. Create a Discord Bot (platform requirement)

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Create a new application
3. Go to **Bot** tab, click **Reset Token**, copy it
4. Enable these **Privileged Gateway Intents**: Message Content, Server Members, Presence
5. Go to **OAuth2 > URL Generator**, select `bot` scope with permissions: Send Messages, Read Message History, Attach Files, Manage Channels
6. Open the generated URL to invite it to your server

### 2. Clone and Configure

```bash
git clone https://github.com/theboyplunger0x/OpenClaude.git
cd OpenClaude/bridge
npm install
cp ../.env.example .env
```

Edit `.env` with your values:
```env
DISCORD_BOT_TOKEN=your_bot_token
DISCORD_GUILD_ID=your_server_id
DISCORD_OWNER_ID=your_discord_user_id
```

> **How to get IDs:** Enable Developer Mode in Discord (Settings > Advanced > Developer Mode), then right-click on the server/your profile to copy IDs.

### 3. Set Up the System Prompt

Copy the system prompt to the bridge's data directory:

```bash
mkdir -p data
cp ../prompts/system-prompt.txt data/system-prompt.txt
```

Edit `data/system-prompt.txt` to match your machine's paths if needed.

### 4. Run

```bash
npm start
```

Send a message in any channel on your Discord server. Claude will respond.

### 5. (Optional) Run as Admin

For full system control (UAC-protected operations), use the included scripts:

**Windows:**
```bash
start-admin.bat
```

---

## How It Works

### Discord Channel = Project

Each text channel in your Discord server maps to a project directory on the target machine. The bridge auto-creates channels when new folders appear.

```
#general        → C:\Users\you\Desktop\projects\        (root)
#my-app         → C:\Users\you\Desktop\projects\my-app\
#website        → C:\Users\you\Desktop\projects\website\
```

Claude maintains a **persistent session per channel**. You can pick up where you left off, just like a real conversation.

### Screenshots

Claude can capture what's on screen and send it to you via Discord:

```
You: "take a screenshot"
Claude: [captures screen, sends image in Discord]
```

This is what enables visual feedback — you can see what Claude sees. Ask it to open a browser, navigate to a URL, and screenshot the result.

### Mouse & Keyboard

Via PowerShell interop, Claude can:
- Move the mouse to specific coordinates
- Click (left/right)
- Type text into any focused window
- Send keyboard shortcuts

This gives Claude the ability to interact with GUI applications, not just the terminal.

### Sync Log

The `#sync-log` channel (auto-created under a System category) receives a log entry for every interaction:

```
2026-04-06 14:32:05 #my-app | 12.3s | 2847 chars
> fix the login bug and add error handling...
```

This is useful for:
- Monitoring what Claude is doing from another device
- Syncing context to another PC running Claude Code
- Audit trail of all remote operations

---

## Context & Memory System

OpenClaude includes a layered context architecture that makes Claude remember who you are, how you work, and what you've done — across sessions and even across machines.

### Layer 1: Global Config (`~/.claude/CLAUDE.md`)

Your identity, preferences, and rules. Loaded every session automatically.

```markdown
# Who I Am
- Builder / founder
- I design, Claude executes
- Spanish, direct, no filler

# Code Rules
- Immutability: new objects, never mutate
- Small files (200-400 lines, 800 max)
- No console.log in production
- Secrets in env vars only

# Git
- Format: <type>: <description>
- Review before every push
```

See [context/CLAUDE.md.example](context/CLAUDE.md.example) for a full template.

### Layer 2: Rules (`~/.claude/rules/`)

Modular rules organized by topic and language:

```
~/.claude/rules/
├── common/
│   ├── coding-style.md
│   ├── git-workflow.md
│   ├── security.md
│   └── code-review.md
└── typescript/
    └── style.md
```

Claude loads these automatically based on the project's language and context.

### Layer 3: Memory (`~/.claude/projects/<project>/memory/`)

Persistent memory files with structured frontmatter. Inspired by [Engram](https://github.com/Gentleman-Programming/engram)'s approach to agent memory.

```markdown
---
name: user preferences
description: How the user likes to work
type: user
---

- Prefers short responses, no summaries
- Designs UX himself, delegates code execution
- Start simple, enrich — never the reverse
```

Memory types:
- **user** — Who you are, how you work
- **feedback** — Corrections and confirmed approaches
- **project** — Ongoing work, goals, decisions
- **reference** — Pointers to external resources

`MEMORY.md` serves as an index that's always loaded into context. Individual memory files are loaded on demand.

### Layer 4: The Arc (Portable Context)

A numbered series of context documents (`update_1.md`, `update_2.md`, ...) that capture everything a new Claude session needs to understand your world:

- Who you are and how you work
- Active projects and their state
- Architecture decisions already made
- Deploy commands and configuration
- Multi-AI strategy

When you start Claude on a new machine, feed it the latest Arc update and it's immediately productive — no re-explaining needed.

See [arc/template.md](arc/template.md) for the template.

---

## Multi-PC Setup

OpenClaude supports controlling multiple PCs from a single Discord server.

### Strategy 1: One Bridge Per PC

Run the Discord bridge on each machine with different channels mapped to each:
- Machine A channels: `#pc-a-general`, `#pc-a-project`
- Machine B channels: `#pc-b-general`, `#pc-b-project`

### Strategy 2: Shared Sync Log

Both machines write to `#sync-log`. You (or Claude on either machine) can read the log to understand what happened on the other.

### Strategy 3: Context Handoff

When transferring work between machines, generate a context handoff document:

```markdown
# Context Handoff
- Architecture: [current state]
- Last changes: [what was done]
- Pending: [what's next]
- Deploy commands: [how to deploy]
- Env vars needed: [list]
```

See [sync/README.md](sync/README.md) for detailed sync strategies.

---

## OpenClaude vs OpenClaw

| | OpenClaude | OpenClaw |
|---|---|---|
| **Cost** | Your Claude Code subscription (no extra tokens) | API tokens (pay per use) |
| **Setup** | Clone repo, configure Discord bridge | Docker + API keys |
| **Interface** | Discord (mobile, desktop, web) | Web UI |
| **Sessions** | Persistent per channel | Per-session |
| **Memory** | Built-in context system | None |
| **Multi-PC** | Native via Discord channels | Single machine |
| **Computer Use** | Screenshots + mouse/keyboard via PowerShell | Native computer use API |
| **AI Model** | Claude (latest, via CLI) | GPT-4o / GPT-4.1 |

**The bottom line:** OpenClaw is more polished for screen-based automation. OpenClaude is more powerful for developers who want full PC control with persistent context, and requires no additional spending beyond your existing Claude Code subscription.

---

## Project Structure

```
OpenClaude/
├── README.md                     # You are here
├── .env.example                  # Environment variables template
│
├── bridge/                       # Discord bridge
│   ├── index.js                  # Main bridge — thin passthrough between Discord and Claude CLI
│   ├── package.json
│   ├── start-admin.bat           # Launch as admin (Windows)
│   └── start-admin.ps1
│
├── prompts/                      # System prompts for Claude
│   ├── system-prompt.txt         # Main prompt — gives Claude full PC control
│   └── capabilities.md           # Reference: all available PC control commands
│
├── context/                      # Context & memory architecture
│   ├── CLAUDE.md.example         # Template for ~/.claude/CLAUDE.md
│   ├── rules/                    # Modular rules (copy to ~/.claude/rules/)
│   │   ├── common/
│   │   │   ├── coding-style.md
│   │   │   ├── git-workflow.md
│   │   │   ├── security.md
│   │   │   └── code-review.md
│   │   └── typescript/
│   │       └── style.md
│   └── memory/                   # Memory system templates
│       ├── MEMORY.md.example
│       └── README.md
│
├── arc/                          # The Arc — portable context system
│   ├── README.md
│   └── template.md
│
├── sync/                         # Multi-PC synchronization
│   └── README.md
│
└── docs/                         # Detailed documentation
    ├── architecture.md           # Full system architecture
    ├── discord-setup.md          # Step-by-step Discord bridge setup
    ├── computer-use.md           # PC control capabilities deep dive
    └── memory-system.md          # Memory & context management guide
```

---

## Security Considerations

- **Owner-only access:** The bridge only responds to your Discord user ID
- **No credentials in code:** Everything goes through `.env`
- **Bypass mode:** The bridge runs Claude with `--permission-mode bypassPermissions` — this gives Claude full control. Only run this on machines you own and control
- **Discord server:** Keep your server private or restricted. Anyone with access to your channels could potentially see Claude's responses
- **Screenshots:** May capture sensitive information on screen. Screenshots are sent via Discord (encrypted in transit)

---

## V2 Roadmap: Agent SDK

The current bridge is intentionally simple — ~250 lines of JS, zero complexity, anyone can understand it. But if you want more control, [Claude Agent SDK](https://github.com/anthropics/claude-agent-sdk-python) opens up a more powerful architecture:

| Feature | Current (v1) | Agent SDK (v2) |
|---|---|---|
| **Language** | Node.js | Python |
| **Claude integration** | CLI spawn (`claude -p`) | Programmatic API (`ClaudeSDKClient`) |
| **PC control** | PowerShell commands in system prompt | Native custom tools (`@tool` decorator) |
| **Security** | `bypassPermissions` (all or nothing) | Hooks + guardrails (intercept before execution) |
| **Sessions** | Manual JSON file | Managed by SDK |
| **Multi-agent** | Single Claude instance | Subagents + session forking |

**What v2 would look like:**
- Screenshots, mouse, keyboard as proper MCP tools (not PowerShell strings in a prompt)
- `PreToolUse` hooks to block dangerous operations before they execute
- Specialized sub-agents (one for code, one for computer use, one for file management)
- Proper session state without manual JSON tracking

The v1 bridge works and is accessible. The Agent SDK path is for when you want production-grade control.

---

## Credits

Built by [@theboyplunger0x](https://github.com/theboyplunger0x).

Context and memory architecture inspired by [Engram](https://github.com/Gentleman-Programming/engram) by Gentleman Programming.

Powered by [Claude Code](https://docs.anthropic.com/en/docs/claude-code) by Anthropic.

---

## License

MIT — do whatever you want with it.
