# PC Control Capabilities Reference

Complete reference of what Claude can do on a Windows machine via OpenClaude.

---

## File System

```bash
# Create files/directories
mkdir -p path/to/dir
echo "content" > file.txt

# Read files
cat file.txt
type file.txt           # Windows native

# Edit files (Claude uses built-in Edit tool)

# Delete
rm file.txt
rmdir /s /q directory   # Windows native
```

## Execute Commands

```bash
# Any bash command (via Git Bash / WSL)
ls -la
git status
npm install

# PowerShell
powershell -Command "Get-Process"

# Windows native
dir
ipconfig
tasklist
```

## Screenshots

```powershell
# Take a screenshot and save to file
powershell -File "data/take-screenshot.ps1" -OutputPath "data/screenshots/shot-1.png"
```

The PowerShell script uses `System.Windows.Forms` and `System.Drawing` to capture the primary screen. The bot picks up `[SCREENSHOT:path]` markers in Claude's response and sends them as Discord image attachments.

## Mouse Control

```powershell
# Move cursor to coordinates (x, y)
powershell -Command "Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.Cursor]::Position = New-Object System.Drawing.Point(500, 300)"

# Left click at current position
powershell -Command "Add-Type -MemberDefinition '[DllImport(\"user32.dll\")] public static extern void mouse_event(int f,int x,int y,int d,int e);' -Name U -Namespace W; [W.U]::mouse_event(2,0,0,0,0); [W.U]::mouse_event(4,0,0,0,0)"

# Right click at current position
powershell -Command "Add-Type -MemberDefinition '[DllImport(\"user32.dll\")] public static extern void mouse_event(int f,int x,int y,int d,int e);' -Name U -Namespace W; [W.U]::mouse_event(8,0,0,0,0); [W.U]::mouse_event(16,0,0,0,0)"

# Move + click (combined)
powershell -Command "Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.Cursor]::Position = New-Object System.Drawing.Point(500, 300); Start-Sleep -Milliseconds 100; Add-Type -MemberDefinition '[DllImport(\"user32.dll\")] public static extern void mouse_event(int f,int x,int y,int d,int e);' -Name U -Namespace W; [W.U]::mouse_event(2,0,0,0,0); [W.U]::mouse_event(4,0,0,0,0)"
```

### Mouse Event Codes
| Code | Action |
|------|--------|
| 2 | Left button down |
| 4 | Left button up |
| 8 | Right button down |
| 16 | Right button up |
| 32 | Middle button down |
| 64 | Middle button up |

## Keyboard Control

```powershell
# Type text into focused window
powershell -Command "Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.SendKeys]::SendWait('Hello World')"
```

### SendKeys Special Characters
| Key | Code |
|-----|------|
| Enter | `{ENTER}` |
| Tab | `{TAB}` |
| Escape | `{ESC}` |
| Backspace | `{BACKSPACE}` |
| Delete | `{DELETE}` |
| Arrow Up | `{UP}` |
| Arrow Down | `{DOWN}` |
| Arrow Left | `{LEFT}` |
| Arrow Right | `{RIGHT}` |
| Home | `{HOME}` |
| End | `{END}` |
| Page Up | `{PGUP}` |
| Page Down | `{PGDN}` |
| F1-F12 | `{F1}` - `{F12}` |

### Modifier Keys
| Modifier | Prefix |
|----------|--------|
| Ctrl | `^` |
| Alt | `%` |
| Shift | `+` |

**Examples:**
- `^c` = Ctrl+C
- `^v` = Ctrl+V
- `%{TAB}` = Alt+Tab
- `+{TAB}` = Shift+Tab
- `^%{DELETE}` = Ctrl+Alt+Delete

## Open Files, URLs, and Applications

```bash
# Open a file with default app
start "" "C:\path\to\file.pdf"

# Open a URL in default browser
start "" "https://example.com"

# Open specific application
start "" "notepad.exe"
start "" "C:\Program Files\app\app.exe"

# Open folder in Explorer
start "" "C:\Users\Usuario\Desktop"
```

## Process Management

```bash
# List processes
tasklist

# Kill a process
taskkill /IM "process.exe" /F

# Start a background process
start /B command
```

## Visual Workflow Pattern

For tasks that involve visual output (web pages, GUI apps, etc.):

```
1. Create/modify files
2. Open result:        start "" "output.html"
3. Wait for render:    timeout /t 3 /nobreak
4. Capture screen:     powershell -File "take-screenshot.ps1" -OutputPath "shot.png"
5. Send to user:       Include [SCREENSHOT:shot.png] in response
```

This pattern gives Claude a feedback loop — it can see what it created and iterate.
