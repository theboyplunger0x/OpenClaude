# Memory & Context Management Guide

## The Problem

AI agents forget everything between sessions. Every new conversation starts from zero. This is the single biggest friction point in using AI for real work.

## OpenClaude's Solution: Layered Context

Four complementary layers, from always-on to portable:

```
┌─────────────────────────────────────────┐
│  Layer 4: The Arc                       │  Portable — GitHub
│  Complete world snapshots for new envs  │
├─────────────────────────────────────────┤
│  Layer 3: Memory                        │  Per-project — local
│  Persistent observations with types     │
├─────────────────────────────────────────┤
│  Layer 2: Rules                         │  Modular — local
│  Topic & language-specific rules        │
├─────────────────────────────────────────┤
│  Layer 1: CLAUDE.md                     │  Global — always loaded
│  Identity, preferences, base rules      │
└─────────────────────────────────────────┘
```

## Layer 1: CLAUDE.md

**Location:** `~/.claude/CLAUDE.md`
**When loaded:** Every single session, automatically.

This is your identity card. Claude reads it before processing any message.

**What goes here:**
- Who you are (role, language, communication style)
- Universal preferences (response length, formatting)
- Base code rules (immutability, file size limits)
- Git conventions
- Deploy safety rules
- Multi-AI strategy

**What doesn't go here:**
- Project-specific details
- Temporary state
- Long lists or references

Keep it under ~200 lines. Every token here costs you on every interaction.

See [context/CLAUDE.md.example](../context/CLAUDE.md.example) for a full template.

## Layer 2: Rules

**Location:** `~/.claude/rules/`
**When loaded:** Based on project context (language, topic).

Modular rules organized by category:

```
~/.claude/rules/
├── common/              # Apply to all projects
│   ├── coding-style.md
│   ├── git-workflow.md
│   ├── security.md
│   └── code-review.md
├── typescript/          # Apply to TS projects
│   └── style.md
├── python/              # Apply to Python projects
│   └── style.md
└── react/               # Apply to React projects
    └── patterns.md
```

**Key principle:** Rules are assertions, not documentation. Each file should be a concise list of do's and don'ts, not an essay.

See [context/rules/](../context/rules/) for examples.

## Layer 3: Memory

**Location:** `~/.claude/projects/<project-hash>/memory/`
**When loaded:** `MEMORY.md` (index) always loaded. Individual files on demand.

This is where Claude stores observations that should persist across sessions.

### Memory Types

| Type | Purpose | Example |
|------|---------|---------|
| **user** | Who you are, expertise | "Senior Go dev, new to React" |
| **feedback** | Corrections & confirmations | "Don't mock the DB in tests" |
| **project** | Ongoing work, goals, decisions | "Merge freeze until March 5" |
| **reference** | Pointers to external resources | "Bugs tracked in Linear INGEST" |

### Memory File Format

```markdown
---
name: descriptive name
description: one-line summary (used for relevance matching)
type: user | feedback | project | reference
---

The actual memory content.

For feedback/project types:
**Why:** The reason behind this observation.
**How to apply:** When and where this matters.
```

### MEMORY.md Index

Always loaded. One line per memory, under 150 chars:

```markdown
- [User Profile](user_profile.md) — role, preferences, communication style
- [No DB Mocks](feedback_testing.md) — integration tests must use real DB
```

Keep under 200 lines. If it grows larger, consolidate related memories.

### Engram Influence

This memory system takes inspiration from [Engram](https://github.com/Gentleman-Programming/engram):

- **Structured types** instead of raw text dumps
- **Topic-key deduplication** — update existing memories instead of creating duplicates
- **Progressive disclosure** — quick index + detailed files
- **Session scoping** — memories tied to work contexts

The difference: Engram uses SQLite + a Go binary. OpenClaude uses plain markdown files — zero dependencies, works natively with Claude Code.

## Layer 4: The Arc

**Location:** Private GitHub repo
**When loaded:** Manually, at session start on new machines.

The Arc is for portability. When you sit down at a new machine:

1. Open Claude Code
2. Paste the latest `update_N.md`
3. Claude now has full context

See [arc/README.md](../arc/README.md) for details.

## How They Work Together

**Day-to-day on your main machine:**
- CLAUDE.md + Rules + Memory handle everything
- Memory grows organically as Claude learns about you and your projects

**Starting work on a new machine:**
- Feed the latest Arc update
- Set up CLAUDE.md (or copy from Arc)
- Memory builds up from scratch as you work

**Switching between projects:**
- CLAUDE.md stays constant (global config)
- Rules load based on project language
- Memory is per-project (different observations per codebase)

**After a long break:**
- Read the latest Arc update to refresh context
- Check MEMORY.md for project-specific state
- You're back up to speed

## Tips

1. **Don't over-memorize.** If it's in the code or git history, don't store it in memory.
2. **Prune regularly.** Stale memories are worse than no memories — they mislead.
3. **Feedback memories are gold.** Every correction you give Claude should become a feedback memory so it doesn't repeat the mistake.
4. **Keep MEMORY.md clean.** It's loaded every time. Dead entries waste tokens.
5. **Arc updates are snapshots.** Don't try to keep them current — create a new one when things change significantly.
