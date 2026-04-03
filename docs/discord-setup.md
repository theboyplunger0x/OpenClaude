# Discord Bridge Setup — Step by Step

## 1. Create a Discord Server

If you don't have one already:
1. Open Discord
2. Click the **+** button on the left sidebar
3. Choose **Create My Own**
4. Name it whatever you want (e.g., "My Claude Server")

## 2. Enable Developer Mode

1. Discord Settings > Advanced > **Developer Mode** ON
2. This lets you right-click to copy IDs

## 3. Get Your IDs

- **Server (Guild) ID:** Right-click the server icon > Copy Server ID
- **Your User ID:** Right-click your name in the member list > Copy User ID

## 4. Create a Discord Bot (platform requirement)

1. Go to [discord.com/developers/applications](https://discord.com/developers/applications)
2. Click **New Application**, name it (e.g., "OpenClaude")
3. Go to the **Bot** tab
4. Click **Reset Token** and copy the token — save it, you won't see it again
5. Under **Privileged Gateway Intents**, enable:
   - **Message Content Intent**
   - **Server Members Intent**
   - **Presence Intent**

## 5. Invite It to Your Server

1. Go to **OAuth2 > URL Generator**
2. Under **Scopes**, check: `bot`
3. Under **Bot Permissions**, check:
   - Send Messages
   - Read Message History
   - Attach Files
   - Manage Channels (for auto-creating project channels)
   - Read Messages/View Channels
4. Copy the generated URL and open it in your browser
5. Select your server and authorize

## 6. Configure the Bridge

```bash
cd OpenClaude/bridge
cp ../.env.example .env
```

Edit `.env`:
```env
DISCORD_BOT_TOKEN=your_bot_token_from_step_4
DISCORD_GUILD_ID=your_server_id_from_step_3
DISCORD_OWNER_ID=your_user_id_from_step_3
```

## 7. Set Up the System Prompt

```bash
mkdir -p data
cp ../prompts/system-prompt.txt data/system-prompt.txt
```

Edit `data/system-prompt.txt` — replace the `{{placeholders}}` with your actual paths:
- `{{PROJECTS_DIR}}` → where your projects live (e.g., `C:\Users\You\Desktop\projects`)
- `{{DATA_DIR}}` → the bridge's data directory (e.g., `C:\path\to\OpenClaude\bridge\data`)
- `{{SCREENSHOTS_DIR}}` → screenshots directory (e.g., `C:\path\to\OpenClaude\bridge\data\screenshots`)

## 8. Install and Run

```bash
npm install
npm start
```

You should see:
```
Bridge connected as OpenClaude#1234
#sync-log channel ready.
```

## 9. Test It

Send a message in any channel on your Discord server:
```
What OS is this machine running?
```

Claude should respond with the OS info.

## 10. Try Screenshots

```
Take a screenshot of the desktop
```

Claude will capture the screen and send it as a Discord image.

## Troubleshooting

### Bridge doesn't respond
- Check that `DISCORD_OWNER_ID` matches your actual Discord user ID
- Check that `DISCORD_GUILD_ID` matches your server ID
- Make sure the bot token has Message Content Intent enabled
- Check the console for error messages

### "Missing system prompt" error
- Make sure `data/system-prompt.txt` exists
- Copy it from `prompts/system-prompt.txt` and edit paths

### Claude command not found
- Make sure Claude Code CLI is installed: `claude --version`
- Make sure it's authenticated: `claude auth`

### Screenshots are empty or error
- Screenshots require a graphical desktop session
- Won't work over pure SSH — need RDP or physical access
- Make sure PowerShell execution policy allows scripts

### Messages time out
- Default timeout is 10 minutes (600 seconds)
- Complex tasks may take longer
- Claude will show typing indicator while processing
