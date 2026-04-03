# Memory System

Claude Code has a built-in persistent memory system that stores context across sessions. This is one of OpenClaude's key advantages over OpenClaw — your AI actually remembers.

## How It Works

Memory lives in `~/.claude/projects/<project-hash>/memory/`. Each memory is a markdown file with structured frontmatter:

```markdown
---
name: descriptive name
description: one-line description (used to decide relevance)
type: user | feedback | project | reference
---

Content of the memory.
```

`MEMORY.md` is an index file that's always loaded. Individual memories are loaded on demand.

## Memory Types

### user
Who you are, how you work, your expertise. Helps Claude tailor its behavior.

```markdown
---
name: user profile
description: developer role, preferences, expertise areas
type: user
---

- Senior backend engineer, 10 years Go, new to React
- Prefers terse responses, no summaries
- Designs architecture, delegates implementation
```

### feedback
Corrections and confirmed approaches. Prevents repeating mistakes.

```markdown
---
name: no mocked DB tests
description: integration tests must use real database, not mocks
type: feedback
---

Integration tests must hit a real database, not mocks.
**Why:** Previous incident where mock/prod divergence masked a broken migration.
**How to apply:** Any test touching DB should use the test database, not jest mocks.
```

### project
Ongoing work, goals, deadlines, decisions.

```markdown
---
name: merge freeze
description: no non-critical merges after 2026-03-05 for mobile release
type: project
---

Merge freeze begins 2026-03-05 for mobile release cut.
**Why:** Mobile team is cutting a release branch, can't have instability.
**How to apply:** Flag any non-critical PR work scheduled after that date.
```

### reference
Pointers to external resources and systems.

```markdown
---
name: latency dashboard
description: Grafana dashboard for API latency monitoring
type: reference
---

grafana.internal/d/api-latency is the oncall latency dashboard.
**How to apply:** Check it when editing request-path code.
```

## Inspired By

This memory architecture takes ideas from [Engram](https://github.com/Gentleman-Programming/engram) by Gentleman Programming — a persistent memory system for AI coding agents. Engram uses SQLite + FTS5 for search, structured observation types, and session-scoped context. OpenClaude adapts these concepts into Claude Code's native file-based memory, keeping it zero-dependency and immediately usable.

Key patterns borrowed from Engram:
- **Structured capture** — typed observations instead of raw dumps
- **Deduplication** — topic-key based updates instead of duplicates
- **Progressive disclosure** — index for quick lookup, full files for detail
- **Session scoping** — memories tied to specific work contexts
