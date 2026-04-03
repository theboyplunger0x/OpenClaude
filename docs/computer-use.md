# Computer Use — Deep Dive

## How Claude Controls the PC

OpenClaude gives Claude full computer control through three mechanisms:

1. **CLI tools** — bash, PowerShell, any command-line program
2. **PowerShell .NET interop** — screen capture, mouse, keyboard via Windows APIs
3. **Claude Code built-in tools** — file editing, search, glob, grep

This is different from Anthropic's "Computer Use" API feature (which uses vision + native mouse/keyboard). OpenClaude achieves similar results through shell commands.

## The Screenshot → Decide → Act Loop

The most powerful pattern is the visual feedback loop:

```
1. Take screenshot     → Claude sees the screen
2. Analyze what's on screen
3. Execute action      → mouse click, keyboard input, command
4. Take screenshot     → Verify the result
5. Repeat until done
```

**Example: Filling out a web form**
```
User: "Go to example.com and fill out the contact form with my info"

Claude:
1. start "" "https://example.com"
2. timeout /t 3 /nobreak
3. [takes screenshot, sees the page]
4. [clicks on Name field at coordinates (400, 300)]
5. [types "John Doe"]
6. [tabs to next field]
7. [types email]
8. [takes screenshot to verify]
9. [clicks Submit]
10. [takes final screenshot]
```

## Coordinate Finding

The tricky part is knowing WHERE to click. Without Anthropic's native Computer Use (which does OCR/vision on screenshots), Claude relies on:

1. **Known layouts** — if Claude created the UI, it knows where elements are
2. **Standard positions** — taskbar, system tray, window controls
3. **Screenshots + reasoning** — Claude can analyze a screenshot and estimate coordinates
4. **Trial and error** — click, screenshot, adjust

For precise GUI automation, Anthropic's Computer Use API (available on macOS via Claude Code Desktop) is more reliable. OpenClaude's approach works well for:
- Applications with predictable layouts
- Web pages Claude created itself
- Terminal/CLI operations (no clicking needed)
- Tasks where approximate positioning is fine

## What Works Well

| Task | Reliability |
|------|-------------|
| File operations | Excellent — pure CLI |
| Shell commands | Excellent — pure CLI |
| Git operations | Excellent — pure CLI |
| Code editing | Excellent — Claude Code native tools |
| Web development | Great — create + open + screenshot |
| Screenshots | Great — PowerShell script |
| Opening URLs/apps | Great — `start` command |
| Typing into focused windows | Good — SendKeys |
| Mouse clicking known positions | Good — coordinate-based |
| Complex GUI navigation | Fair — needs screenshot loop |
| Drag and drop | Limited — possible but finicky |

## Limitations

### No native screen reading
Claude can't "see" the screen in real-time. It takes a screenshot, receives it as an image, then reasons about it. There's latency.

### Coordinate-based clicking is fragile
Different screen resolutions, DPI settings, and window positions change where elements appear. What works on a 1920x1080 display may not work on 4K.

### No window focus guarantee
`SendKeys` sends keystrokes to the currently focused window. If focus changes between moving the mouse and typing, keys go to the wrong window.

### Single monitor
The screenshot script captures the primary monitor only. Multi-monitor setups would need modification.

## Extending to macOS/Linux

### macOS
- Screenshots: `screencapture -x output.png`
- Mouse: `cliclick` or AppleScript
- Keyboard: `osascript -e 'tell application "System Events" to keystroke "text"'`
- Or use Claude Code Desktop which has native Computer Use

### Linux (X11)
- Screenshots: `scrot output.png` or `import -window root output.png`
- Mouse: `xdotool mousemove X Y && xdotool click 1`
- Keyboard: `xdotool type "text"`

The system prompt would need to be adapted for each OS, but the bridge architecture stays the same.

## The Missing Piece: Full Computer Use API

Anthropic's Computer Use API provides native vision-based interaction — Claude literally sees the screen and can identify UI elements by their visual appearance, not just coordinates.

As of April 2026:
- Available via Claude API (costs tokens)
- Available in Claude Code Desktop on macOS
- Not yet available in Claude Code CLI on Windows

When it becomes available on Windows CLI, OpenClaude will integrate it. Until then, the PowerShell-based approach works for most use cases.
