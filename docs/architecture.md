# System Architecture

## Overview

OpenClaude is a thin bridge architecture. The intelligence is Claude Code CLI. Everything else is plumbing.

```
┌─────────────────────────────────────────────────────────┐
│                    YOU (any device)                      │
│              phone / laptop / tablet                     │
└────────────────────┬────────────────────────────────────┘
                     │ Discord message
                     ▼
┌─────────────────────────────────────────────────────────┐
│                  DISCORD SERVER                          │
│                                                          │
│  #general          #project-a        #sync-log           │
│  (root dir)        (project dir)     (activity log)      │
│                                                          │
└────────────────────┬────────────────────────────────────┘
                     │ discord.js event
                     ▼
┌─────────────────────────────────────────────────────────┐
│              DISCORD BRIDGE (Node.js)                     │
│                                                          │
│  ┌─────────────┐  ┌──────────────┐  ┌───────────────┐   │
│  │ Message      │  │ Session      │  │ Channel       │   │
│  │ Router       │  │ Manager      │  │ Sync          │   │
│  └──────┬──────┘  └──────────────┘  └───────────────┘   │
│         │                                                │
│         │ spawn("claude", ["-p", ...])                   │
│         ▼                                                │
│  ┌─────────────────────────────────────────┐             │
│  │         CLAUDE CODE CLI                  │             │
│  │  --permission-mode bypassPermissions     │             │
│  │  --system-prompt-file prompt.txt         │             │
│  │  --resume <session-id>                   │             │
│  │  --output-format json                    │             │
│  └──────┬──────────────────────────────────┘             │
│         │                                                │
└─────────┼────────────────────────────────────────────────┘
          │ Full system access
          ▼
┌─────────────────────────────────────────────────────────┐
│              TARGET PC (Windows)                         │
│                                                          │
│  ┌──────────┐ ┌──────────┐ ┌───────────┐ ┌──────────┐  │
│  │ File     │ │ Shell    │ │ Screen    │ │ GUI      │  │
│  │ System   │ │ (bash/   │ │ Capture   │ │ Control  │  │
│  │          │ │  PS)     │ │ (PS)      │ │ (mouse/  │  │
│  │          │ │          │ │           │ │  keyboard)│  │
│  └──────────┘ └──────────┘ └───────────┘ └──────────┘  │
└─────────────────────────────────────────────────────────┘
```

## Key Design Decisions

### Why Discord (not Telegram, Slack, or a web UI)?

1. **Free and everywhere** — Discord works on phone, desktop, and web
2. **Channels = projects** — Natural mapping of channels to project directories
3. **File attachments** — Screenshots sent as images, no base64 hacks
4. **Rich formatting** — Code blocks, embeds, reactions
5. **Server-based** — One server, multiple bridges, multiple machines
6. **Always-on** — No session timeouts like web UIs

### Why Claude Code CLI (not the API)?

1. **No API costs** — Uses your subscription, not per-token billing
2. **Built-in tools** — File editing, glob, grep, bash — all native
3. **Session persistence** — `--resume` picks up where you left off
4. **Permission system** — `bypassPermissions` for full control
5. **System prompt** — `--system-prompt-file` for consistent behavior
6. **JSON output** — `--output-format json` for structured responses

### Why bypassPermissions?

Claude Code normally asks for permission before running commands, editing files, etc. In remote control mode, you can't approve each action interactively. `bypassPermissions` lets Claude execute freely.

**This is a conscious security tradeoff.** Only run this on machines you own and control. The bridge's owner-only check is the security boundary.

### Why PowerShell for screenshots/mouse/keyboard?

Windows doesn't have native CLI tools for screen capture or input simulation. PowerShell gives access to .NET assemblies (`System.Windows.Forms`, `System.Drawing`) and Win32 APIs (`user32.dll`) that provide these capabilities without external dependencies.

## Data Flow

### Message Processing

```
1. Discord message received
2. Validate: is it from the owner? in the right server?
3. Check: is this channel already processing a message? (queue control)
4. Resolve project directory from channel name
5. Get or create session ID for this channel
6. Spawn claude CLI with prompt via stdin
7. Wait for JSON response (up to 10 minutes)
8. Parse response, extract [SCREENSHOT:path] markers
9. Split response into 2000-char chunks (Discord limit)
10. Send text + screenshot attachments
11. Post summary to #sync-log
12. Check for new project folders → create Discord channels
```

### Session Persistence

```
sessions.json = {
  "channel-id-1": "session-uuid-1",
  "channel-id-2": "session-uuid-2"
}
```

Each channel gets its own Claude session. `--resume session-id` continues the conversation. `/reset` in Discord clears the session.

### Screenshot Flow

```
1. Claude decides to take a screenshot
2. Runs PowerShell script → saves PNG to data/screenshots/
3. Includes [SCREENSHOT:path] in its text response
4. Bridge extracts the marker, reads the file
5. Sends as Discord AttachmentBuilder
6. User sees the image in Discord
```

## Context Architecture

Three layers, loaded automatically:

```
Layer 1: ~/.claude/CLAUDE.md
         Global config — identity, preferences, rules
         Loaded every session

Layer 2: ~/.claude/rules/**/*.md
         Modular rules by topic and language
         Loaded based on project context

Layer 3: ~/.claude/projects/<hash>/memory/**
         Persistent observations with structured types
         MEMORY.md index always loaded, files on demand

Layer 4: Arc updates (manual)
         Portable context for new machines
         Fed at session start
```

## Scaling

### Multiple Projects
Each Discord channel maps to a directory. Claude automatically creates channels when new folders appear in the projects directory.

### Multiple Machines
Run a bridge on each machine in the same Discord server. Use channel naming to distinguish machines (e.g., `#pc-a-project`, `#pc-b-project`). All activity logs go to `#sync-log`.

### Multiple Users
The bridge only responds to `DISCORD_OWNER_ID`. For team use, you'd need to extend the owner check to a list of allowed user IDs.

## Future: Agent SDK Architecture (v2)

The current bridge spawns Claude Code CLI as a child process. The [Claude Agent SDK](https://github.com/anthropics/claude-agent-sdk-python) enables a more powerful pattern:

```
Discord Message
    → Discord Bridge (Python)
        → ClaudeSDKClient (in-process)
            → Custom MCP Tools (take_screenshot, move_mouse, click, type_text)
            → PreToolUse Hooks (block dangerous operations)
            → Subagents (specialized for different tasks)
```

Key differences:
- **Custom tools** — Screenshot/mouse/keyboard as native MCP tools instead of PowerShell strings in a system prompt
- **Hooks** — Intercept and validate tool calls before execution (security guardrails)
- **Session forking** — Spawn subagents for parallel tasks
- **In-process** — No child process overhead, direct Python API
