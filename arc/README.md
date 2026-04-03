# The Arc — Portable Context System

The Arc is a series of numbered context documents that capture everything a new Claude session needs to understand your world. When you start Claude on a new machine, feed it the latest Arc update and it's immediately productive.

## The Problem

Every time you start a new Claude session — on a new machine, in a new terminal, or after context resets — you lose everything. Claude doesn't know who you are, what you've built, or what decisions you've already made.

## The Solution

Maintain a series of `update_N.md` files in a private GitHub repo. Each update is a complete snapshot of:

1. **Who you are** — identity, preferences, communication style
2. **Your rules** — code standards, deploy procedures, review process
3. **Active projects** — architecture, stack, deploy commands, current state
4. **Decisions made** — what was decided and why
5. **Multi-AI strategy** — which AI does what, boundaries

## How to Use

### Starting a new session on a new machine
1. Open Claude Code
2. Paste the latest `update_N.md` as your first message (or put it in `~/.claude/CLAUDE.md`)
3. Claude now has full context — no re-explaining needed

### During a session
If something valuable comes up (a pattern, decision, learning), add it to the next Arc update. Don't wait — capture it while it's fresh.

### Growing the Arc
- `update_1.md` — Initial setup: who you are, rules, first project
- `update_2.md` — New projects, architecture changes, new tools
- `update_3.md` — System topology, new capabilities, new machines
- Each update is incremental — only what's new or changed

### From project to global
When a pattern emerges in one project but applies everywhere, promote it to the Arc. It could be a coding pattern, a workflow, a tool, or a lesson learned.

## Hosting

Keep the Arc in a **private** GitHub repo. It may contain project-specific details you don't want public.

```bash
# Example structure
ClaudeArc/
├── update_1.md
├── update_2.md
├── update_3.md
└── update_4.md
```

## Arc vs Memory vs CLAUDE.md

| | Arc | Memory | CLAUDE.md |
|---|---|---|---|
| **Scope** | Global, all machines | Per-project | Global config |
| **Portability** | GitHub, share anywhere | Local to machine | Local to machine |
| **Content** | Complete world snapshot | Specific observations | Rules and preferences |
| **When to use** | New machine / new session | Ongoing learning | Always-on config |
| **Format** | Free-form narrative | Structured frontmatter | Structured config |

They're complementary. CLAUDE.md is your always-on config. Memory captures ongoing learnings. The Arc is your portable brain dump for bootstrapping new environments.
