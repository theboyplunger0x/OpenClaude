# Multi-PC Synchronization

Strategies for keeping multiple Claude-controlled machines in sync.

## The Problem

You have Claude running on multiple PCs. Work done on one machine needs to be visible to the other. Without sync, each Claude instance is blind to what happened elsewhere.

## Strategy 1: Discord Sync Log (Recommended)

The bridge automatically posts to `#sync-log` after every interaction:

```
2026-04-06 14:32:05 #my-app | 12.3s | 2847 chars
> fix the login bug and add error handling...
```

**How to use from another PC:**
Tell Claude on your main machine: "Read the latest messages from #sync-log and tell me what the remote PC has been doing."

Since both machines share the same Discord server, this is the easiest sync path.

## Strategy 2: Activity Log File

Claude writes summaries of important work to a shared file:

```markdown
# Activity Log

## 2026-04-06

### my-app (14:30)
- Fixed login bug: was passing wrong token format to auth endpoint
- Added error handling for expired tokens
- Status: working, needs UI for error state

### website (16:00)
- Updated hero section copy
- Added responsive breakpoints for mobile
- Status: ready for review
```

**Sync via:**
- Git (both machines push/pull from same repo)
- Cloud drive (Dropbox, OneDrive, Google Drive)
- Manual copy

## Strategy 3: Context Handoff Document

For transferring active work between machines, generate a complete handoff:

```markdown
# Context Handoff — [Project Name]
**From:** PC-Remote
**To:** PC-Main
**Date:** 2026-04-06

## What Was Done
- [Specific changes made]

## Current State
- [What's working, what's broken]

## Pending
- [What's next]

## Architecture
- [Key files and their purpose]

## How to Deploy
- [Exact commands]

## Env Vars Needed
- [List of required environment variables]
```

Tell Claude: "Generate a context handoff document for this project" and it will create one based on the current state.

## Strategy 4: Git Sync

Both machines work on the same git repo. Push/pull keeps code in sync. The Arc (update files) keeps context in sync.

```bash
# On remote PC after work
git add -A && git commit -m "feat: login bug fix" && git push

# On main PC
git pull
```

**Limitation:** This only syncs code, not Claude's session state or memory. Use the Arc for that.

## Recommended Setup

1. **Always-on:** Discord sync log (automatic, zero effort)
2. **For important work:** Activity log file in shared storage
3. **For handoffs:** Context handoff document
4. **For code:** Git push/pull
5. **For AI context:** Arc updates in private GitHub repo
