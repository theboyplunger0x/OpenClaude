import "dotenv/config";
import {
  Client,
  GatewayIntentBits,
  Partials,
  ChannelType,
  AttachmentBuilder,
} from "discord.js";
import { spawn } from "child_process";
import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  existsSync,
  readdirSync,
} from "fs";
import { join } from "path";

// --- Configuration ---

const OWNER_ID = process.env.DISCORD_OWNER_ID;
const GUILD_ID = process.env.DISCORD_GUILD_ID;

// Where Claude creates/manages projects
const PROJECTS_DIR =
  process.env.PROJECTS_DIR || join(process.env.HOME || process.env.USERPROFILE, "Desktop", "projects");

const DATA_DIR = join(process.cwd(), "data");
const SCREENSHOTS_DIR = join(DATA_DIR, "screenshots");
const SESSION_FILE = join(DATA_DIR, "sessions.json");
const SYSTEM_PROMPT_FILE = join(DATA_DIR, "system-prompt.txt");
const SCREENSHOT_SCRIPT = join(DATA_DIR, "take-screenshot.ps1");

// --- Bootstrap ---

if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
if (!existsSync(SCREENSHOTS_DIR)) mkdirSync(SCREENSHOTS_DIR, { recursive: true });
if (!existsSync(PROJECTS_DIR)) mkdirSync(PROJECTS_DIR, { recursive: true });

if (!existsSync(SYSTEM_PROMPT_FILE)) {
  console.error(`Missing system prompt: ${SYSTEM_PROMPT_FILE}`);
  console.error("Copy prompts/system-prompt.txt to bridge/data/system-prompt.txt and edit paths.");
  process.exit(1);
}

const sessions = loadJSON(SESSION_FILE, {});

// Create reusable PowerShell screenshot script
writeFileSync(
  SCREENSHOT_SCRIPT,
  `param([string]$OutputPath)
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
$screen = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
$bitmap = New-Object System.Drawing.Bitmap($screen.Width, $screen.Height)
$graphics = [System.Drawing.Graphics]::FromImage($bitmap)
$graphics.CopyFromScreen($screen.Location, [System.Drawing.Point]::Empty, $screen.Size)
$bitmap.Save($OutputPath)
$graphics.Dispose()
$bitmap.Dispose()
Write-Host "OK"`
);

// --- Helpers ---

function loadJSON(path, fallback) {
  try {
    return JSON.parse(readFileSync(path, "utf-8"));
  } catch {
    return fallback;
  }
}

function saveSessions() {
  writeFileSync(SESSION_FILE, JSON.stringify(sessions, null, 2));
}

function splitMessage(text, maxLen = 2000) {
  const parts = [];
  while (text.length > maxLen) {
    let splitAt = text.lastIndexOf("\n", maxLen);
    if (splitAt === -1) splitAt = maxLen;
    parts.push(text.slice(0, splitAt));
    text = text.slice(splitAt);
  }
  if (text.length > 0) parts.push(text);
  return parts;
}

function extractScreenshots(text) {
  const imagePaths = [];
  const cleanText = text
    .replace(/\[SCREENSHOT:([^\]]+)\]/g, (_, path) => {
      const cleanPath = path.trim();
      if (existsSync(cleanPath)) imagePaths.push(cleanPath);
      return "";
    })
    .trim();
  return { cleanText, imagePaths };
}

function getProjectFolders() {
  try {
    return new Set(
      readdirSync(PROJECTS_DIR, { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .map((d) => d.name)
    );
  } catch {
    return new Set();
  }
}

function getProjectCwd(channelName) {
  if (!channelName || channelName === "general") return PROJECTS_DIR;
  const projectDir = join(PROJECTS_DIR, channelName);
  if (!existsSync(projectDir)) mkdirSync(projectDir, { recursive: true });
  return projectDir;
}

// --- Claude Code CLI Bridge ---

function runClaude(prompt, sessionId, cwd) {
  return new Promise((resolve, reject) => {
    const args = [
      "-p",
      "-",
      "--output-format",
      "json",
      "--permission-mode",
      "bypassPermissions",
      "--system-prompt-file",
      SYSTEM_PROMPT_FILE,
    ];
    if (sessionId) args.push("--resume", sessionId);

    const proc = spawn("claude", args, {
      shell: true,
      cwd: cwd || PROJECTS_DIR,
      timeout: 600_000,
      env: { ...process.env },
    });

    let stdout = "";
    let stderr = "";

    proc.stdout.on("data", (data) => {
      stdout += data.toString();
    });
    proc.stderr.on("data", (data) => {
      stderr += data.toString();
    });

    proc.stdin.write(prompt);
    proc.stdin.end();

    proc.on("close", (code) => {
      if (code !== 0) {
        reject(new Error(stderr || `claude exited with code ${code}`));
        return;
      }
      try {
        const parsed = JSON.parse(stdout);
        resolve({
          result: parsed.result || stdout,
          sessionId: parsed.session_id || null,
        });
      } catch {
        resolve({ result: stdout.trim(), sessionId: null });
      }
    });

    proc.on("error", reject);
  });
}

// --- Discord Channel Management ---

async function getProjectsCategory(guild) {
  let category = guild.channels.cache.find(
    (c) => c.type === ChannelType.GuildCategory && c.name.toLowerCase() === "projects"
  );
  if (!category) {
    category = await guild.channels.create({
      name: "Projects",
      type: ChannelType.GuildCategory,
    });
  }
  return category;
}

async function createProjectChannel(guild, folderName) {
  const existing = guild.channels.cache.find(
    (c) => c.type === ChannelType.GuildText && c.name === folderName
  );
  if (existing) return existing;

  const category = await getProjectsCategory(guild);
  return guild.channels.create({
    name: folderName,
    type: ChannelType.GuildText,
    topic: `Project: ${folderName}`,
    parent: category.id,
  });
}

async function syncNewChannels(guild, foldersBefore) {
  const foldersAfter = getProjectFolders();
  const newFolders = [...foldersAfter].filter((f) => !foldersBefore.has(f));
  const created = [];

  for (const folder of newFolders) {
    const channel = await createProjectChannel(guild, folder);
    created.push(channel);
  }
  return created;
}

// --- Sync Log ---

let syncChannel = null;

async function ensureSyncChannel(guild) {
  const existing = guild.channels.cache.find(
    (c) => c.type === ChannelType.GuildText && c.name === "sync-log"
  );
  if (existing) return existing;

  let category = guild.channels.cache.find(
    (c) => c.type === ChannelType.GuildCategory && c.name.toLowerCase() === "system"
  );
  if (!category) {
    category = await guild.channels.create({
      name: "System",
      type: ChannelType.GuildCategory,
    });
  }
  return guild.channels.create({
    name: "sync-log",
    type: ChannelType.GuildText,
    topic: "Automatic activity log — for syncing across machines",
    parent: category.id,
  });
}

async function postSyncLog(channelName, prompt, responseLength, duration) {
  if (!syncChannel) return;
  const timestamp = new Date().toISOString().slice(0, 19).replace("T", " ");
  const summary = prompt.length > 120 ? prompt.slice(0, 120) + "..." : prompt;
  const log = `\`${timestamp}\` **#${channelName}** | ${duration}s | ${responseLength} chars\n> ${summary}`;
  await syncChannel.send(log).catch(() => {});
}

// --- Discord Client ---

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.DirectMessages,
  ],
  partials: [Partials.Channel],
});

const processedMessages = new Set();
const busyChannels = new Set();

client.once("ready", async () => {
  console.log(`Bridge connected as ${client.user.tag}`);
  const guild = client.guilds.cache.get(GUILD_ID);
  if (guild) {
    syncChannel = await ensureSyncChannel(guild);
    console.log("#sync-log channel ready.");
  }
});

client.on("messageCreate", async (message) => {
  // Only respond to the owner, in the configured server
  if (message.author.bot) return;
  if (message.author.id !== OWNER_ID) return;
  if (message.guild && message.guild.id !== GUILD_ID) return;

  // Dedup
  if (processedMessages.has(message.id)) return;
  processedMessages.add(message.id);
  if (processedMessages.size > 500) processedMessages.clear();

  const content = message.content.trim();
  if (!content) return;

  // --- Built-in commands ---

  if (content === "/reset") {
    delete sessions[message.channel.id];
    saveSessions();
    await message.reply("Session reset.");
    return;
  }

  if (content === "/sessions") {
    const list = Object.entries(sessions)
      .map(([chId, sId]) => `<#${chId}>: \`${sId.slice(0, 8)}...\``)
      .join("\n");
    await message.reply(list || "No active sessions.");
    return;
  }

  // --- Queue control ---

  if (busyChannels.has(message.channel.id)) {
    await message.reply("Still processing your previous message. Hold on.");
    return;
  }
  busyChannels.add(message.channel.id);

  // Show typing indicator
  await message.channel.sendTyping();
  const typingInterval = setInterval(() => {
    message.channel.sendTyping().catch(() => {});
  }, 5000);

  try {
    const sessionId = sessions[message.channel.id] || null;
    const channelName = message.channel.name || "general";
    const cwd = getProjectCwd(channelName);
    const foldersBefore = getProjectFolders();

    const startTime = Date.now();
    const response = await runClaude(content, sessionId, cwd);
    const duration = ((Date.now() - startTime) / 1000).toFixed(1);

    // Persist session
    if (response.sessionId) {
      sessions[message.channel.id] = response.sessionId;
      saveSessions();
    }

    // Auto-create channels for new project folders
    if (message.guild) {
      const newChannels = await syncNewChannels(message.guild, foldersBefore);
      if (newChannels.length > 0) {
        const mentions = newChannels.map((c) => `<#${c.id}>`).join(", ");
        await message.channel.send(`Channel created: ${mentions} — continue there.`);
      }
    }

    // Post to sync log
    await postSyncLog(channelName, content, response.result?.length || 0, duration);

    // Extract screenshots and send response
    const { cleanText, imagePaths } = extractScreenshots(response.result || "");
    const text = cleanText || "(No response)";

    const parts = splitMessage(text);
    for (let i = 0; i < parts.length; i++) {
      const isLast = i === parts.length - 1;
      if (isLast && imagePaths.length > 0) {
        const files = imagePaths.map((p) => new AttachmentBuilder(p));
        await message.channel.send({ content: parts[i], files });
      } else {
        await message.channel.send(parts[i]);
      }
    }

    // Screenshots only (no text response)
    if (!cleanText && imagePaths.length > 0) {
      const files = imagePaths.map((p) => new AttachmentBuilder(p));
      await message.channel.send({ files });
    }
  } catch (err) {
    await message.reply(`Error: ${err.message.slice(0, 1900)}`);
  } finally {
    clearInterval(typingInterval);
    busyChannels.delete(message.channel.id);
  }
});

client.login(process.env.DISCORD_BOT_TOKEN);
