import { registerCommand, getCommands } from "../lib/command.js";
import { settings } from "../lib/database.js";
import { config } from "../config.js";
import { sendSavedImage } from "../lib/queen-images.js";
import { queenTiny, queenQuote } from "../lib/message.js";

function runtime() {
  const n = Math.floor(process.uptime());
  return Math.floor(n / 3600) + "h " + Math.floor(n % 3600 / 60) + "m " + n % 60 + "s";
}

function menuText(message, sock, short = false) {
  const prefix = settings.prefix || config.PREFIX || ".";
  const host = process.env.PTERODACTYL ? "Pterodactyl" : process.env.RAILWAY_ENVIRONMENT ? "Railway" : process.env.RENDER ? "Render" : "Node.js";
  const lines = [
    "♡ " + queenTiny("welcome to your royal command archive, my queen.") + " 🎀",
    "╭─ ♛ ᑫᵘᵉᵉⁿ ᴮᵒᵗ ♛ ─╮",
    "┃ 🌸 " + queenTiny("version") + " : " + config.VERSION,
    "┃ 🎀 " + queenTiny("mode") + " : " + queenTiny(settings.mode || config.MODE),
    "┃ 🌺 " + queenTiny("auto status view") + " : " + queenTiny(settings.autoViewStatus ? "on" : "off"),
    "┃ ♡ " + queenTiny("auto status react") + " : " + queenTiny(settings.autoReactStatus ? "on" : "off"),
    "┃ 💌 " + queenTiny("status emoji") + " : " + queenTiny(settings.statusEmoji || "random"),
    "┃ ⏳ " + queenTiny("runtime") + " : " + queenTiny(runtime()),
    "┃ 👑 " + queenTiny("host") + " : " + queenTiny(host),
    "┃ ✿ " + queenTiny("prefix") + " : " + prefix,
    "╰━━━━━━━━━━━━╯",
    "♡ " + queenTiny("at your service, my queen.") + " 🎀"
  ];

  const commands = getCommands();
  const shortNames = new Set(["menu", "menu2", "alive", "ping", "runtime", "owner", "botinfo", "sticker", "toimage", "toaudio", "tourl", "kick", "add", "promote", "demote", "tagall", "hidetag", "public", "private", "setprefix", "setmenuimage", "google", "wiki", "weather", "ask", "imagine", "antilink", "antigroupstatus"]);
  const categories = new Map();

  for (const cmd of commands) {
    if (short && !shortNames.has(cmd.name)) continue;
    const cat = String(cmd.category || "general").toLowerCase();
    if (!categories.has(cat)) categories.set(cat, []);
    categories.get(cat).push(cmd);
  }

  const icons = { general: "🌸", group: "🌹", protection: "👑", owner: "💗", settings: "🎀", status: "💌", media: "🦋", ai: "✨" };
  const categoryOrder = ["general", "owner", "settings", "protection", "group", "status", "media", "message", "contact", "sticker tools", "image processing", "ai", "search", "anime", "audio", "ephoto", "interactive", "games", "economy", "system", "utility"];

  for (const [cat, entries] of [...categories.entries()].sort(([a], [b]) => {
    const ai = categoryOrder.indexOf(a);
    const bi = categoryOrder.indexOf(b);
    return (ai < 0 ? 999 : ai) - (bi < 0 ? 999 : bi) || a.localeCompare(b);
  })) {
    lines.push("╭─ ♛ " + queenTiny(cat) + " " + (icons[cat] || "🌷") + " ─╮");
    for (const cmd of entries.sort((a, b) => a.name.localeCompare(b.name))) {
      const description = String(cmd.description || "open this command").trim();
      lines.push("┃ " + queenTiny(prefix + cmd.name));
      lines.push("┃ ┗ " + queenTiny(description) + " 🌸");
    }
    lines.push("╰━━━━━━━━━━━━╯");
  }

  if (!short) lines.push("♡ " + queenTiny("short menu") + " : " + prefix + "menu2");
  lines.push(queenQuote());
  return lines.join("\n");
}

async function sendMenu(sock, message, caption) {
  const jid = message.key.remoteJid;
  const menuImage = settings.menuImage || "https://raw.githubusercontent.com/THE-ROYAL-EMPIRE/Black-Beast-MD-Bot/main/assets/menu.jpg";
  if (menuImage) {
    try {
      await sendSavedImage(sock, jid, menuImage, caption, message);
      return;
    } catch (error) {
      console.error("Menu image failed:", error?.message || error);
    }
  }
  await sock.sendMessage(jid, { text: caption }, { quoted: message });
}

registerCommand({ name: "menu", aliases: ["help", "commands"], category: "general", description: "Show the Queen Bot command archive" }, async ({ sock, message }) => sendMenu(sock, message, menuText(message, sock)));
registerCommand({ name: "menu2", category: "general", description: "Show the short Queen Bot menu" }, async ({ sock, message }) => sendMenu(sock, message, menuText(message, sock, true)));
