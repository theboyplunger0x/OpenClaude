# Arc — Update N
**Date:** YYYY-MM-DD
**Author:** [Your name] + Claude

---

## What Is This

This file is a portable context package. If you open Claude on another computer (or any AI), feed it this file at the start and it will understand:

1. Who you are and how you work
2. Code and deploy rules
3. Current state of projects
4. Design decisions already made

---

## 1. Who I Am

- **[Your name / handle]** — [role]
- [Communication style]
- [Key preferences]
- [What you delegate vs what you decide]

---

## 2. Code Rules (apply to ALL projects)

### Style
- [Your coding standards]

### Code Review
- [Your review process]

### Deploy Safety
- [Your deploy rules]

### Git
- [Your git conventions]

---

## 3. Active Projects

### [Project Name]

**What:** [One-line description]
**Stack:** [Technologies]
**Deploy:** [Commands and process]
**Current state:** [What's done, what's pending]

**Key decisions:**
- [Decision 1 — and why]
- [Decision 2 — and why]

---

## 4. Multi-AI Strategy

- [Which AI does what]
- [Boundaries and rules]
- [How context is shared between AIs]

---

## 5. How to Use This File

### In Claude Code (CLI or VS Code)
Put this file in the project root as `ARC_CONTEXT.md`, or copy to `~/.claude/CLAUDE.md`.

### In Claude.ai (web)
Paste the content at the start of the conversation, or upload as a file.

### In ChatGPT / Grok / other
Paste the content as the first message.

### For future updates
Create `update_2.md`, `update_3.md`, etc. Each update is incremental. When loading on another machine, pass the latest update (or all of them for full context).

---

*Next update: when there are significant changes in architecture, decisions, or new projects.*
