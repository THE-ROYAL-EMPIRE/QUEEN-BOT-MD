import { registerCommand, getCommands } from "../lib/command.js";
import { settings, saveSettings } from "../lib/database.js";
import { config } from "../config.js";
import { queenTiny, queenQuote } from "../lib/message.js";

function runtime() {
  const n = Math.floor(process.uptime());
  return Math.floor(n/3600)+"h "+Math.floor(n%3600/60)+"m "+n%60+"s";
}
function menuText(message, sock, short = false) {
  const prefix = settings.prefix || config.PREFIX || ".";
  const host = process.env.PTERODACTYL ? "Pterodactyl" : process.env.RAILWAY_ENVIRONMENT ? "Railway" : process.env.RENDER ? "Render" : "Node.js";
  const lines = [
    "╭─ ♛ ᑫᵘᵉᵉⁿ ᴮᵒᵗ ♛ ─╮",
    "┃ 🌸 "+queenTiny("version")+" : "+config.VERSION,
    "┃ 🎀 "+queenTiny("mode")+" : "+queenTiny(settings.mode || config.MODE),
    "┃ 🌺 "+queenTiny("auto status view")+" : "+queenTiny(settings.autoViewStatus ? "on" : "off"),
    "┃ ♡ "+queenTiny("auto status react")+" : "+queenTiny(settings.autoReactStatus ? "on" : "off"),
    "┃ 💌 "+queenTiny("status emoji")+" : "+queenTiny(settings.statusEmoji || "random"),
    "┃ ⏳ "+queenTiny("runtime")+" : "+queenTiny(runtime()),
    "┃ 👑 "+queenTiny("host")+" : "+queenTiny(host),
    "┃ ✿ "+queenTiny("prefix")+" : "+prefix,
    "╰━━━━━━━━━━━━╯",
    "♡ "+queenTiny("at your service, my queen.")+" 🎀"
  ];
  const commands = getCommands();
  const shortNames = new Set(["menu","menu2","alive","ping","runtime","owner","botinfo","sticker","toimage","toaudio","tourl","kick","add","promote","demote","tagall","hidetag","public","private","setprefix","setmenuimage","google","wiki","weather","ask","imagine","antilink","antigroupstatus"]);
  const categories = new Map();
  for (const cmd of commands) {
    if (short && !shortNames.has(cmd.name)) continue;
    const cat = String(cmd.category || "general").toLowerCase();
    if (!categories.has(cat)) categories.set(cat, []);
    categories.get(cat).push(cmd);
  }
  const icons = {general:"🌸",group:"🌹",protection:"👑",owner:"💗",settings:"🎀",status:"💌",media:"🦋",ai:"✨"};
  for (const [cat, entries] of [...categories.entries()].sort(([a],[b])=>a.localeCompare(b))) {
    lines.push("╭─ ♛ "+queenTiny(cat)+" "+(icons[cat] || "🌷")+" ─╮");
    for (const cmd of entries.sort((a,b)=>a.name.localeCompare(b.name))) {
      const aliases = (cmd.aliases || []).map(a=>prefix+a);
      lines.push("┃ "+prefix+cmd.name+(aliases.length ? " / "+aliases.join(" / ") : ""));
    }
    lines.push("╰━━━━━━━━━━━━╯");
  }
  if (!short) lines.push("♡ "+queenTiny("short menu")+" : "+prefix+"menu2");
  lines.push(queenQuote());
  return lines.join("\n");
}
async function sendMenu(sock, message, caption) {
  const jid = message.key.remoteJid;
  const menuImage = settings.menuImage || "https://raw.githubusercontent.com/THE-ROYAL-EMPIRE/Black-Beast-MD-Bot/main/assets/menu.jpg";
  if (menuImage) {
    try { await sock.sendMessage(jid, {image:{url:menuImage},caption}, {quoted:message}); return; }
    catch (error) { console.error("Menu image failed:",error?.message || error); }
  }
  await sock.sendMessage(jid,{text:caption},{quoted:message});
}
registerCommand({name:"menu",aliases:["help","commands"],category:"general",description:"Show the Queen Bot command archive"},async({sock,message})=>sendMenu(sock,message,menuText(message,sock)));
registerCommand({name:"menu2",category:"general",description:"Show the short Queen Bot menu"},async({sock,message})=>sendMenu(sock,message,menuText(message,sock,true)));

registerCommand({
  name: "setmenuimage",
  category: "settings",
  description: "Set the image URL displayed with the menu",
  ownerOnly: true
}, async ({ sock, message, args = [], isOwner }) => {
  const jid = message.key.remoteJid;
  if (!isOwner) {
    await sock.sendMessage(jid, { text: "⛔ This command is reserved for the {{BOTNAME}} owner." }, { quoted: message });
    return;
  }

  // The dispatcher passes the full command in text; args contains only the URL.
  const input = args.join(" ").trim();
  if (!input) {
    await sock.sendMessage(jid, { text: "Usage: .setmenuimage https://ibb.co/your-image\nYou can use an ImgBB page link or a direct image URL." }, { quoted: message });
    return;
  }

  let imageUrl;
  try {
    const parsed = new URL(input);
    if (!["http:", "https:"].includes(parsed.protocol)) throw new Error("Unsupported URL protocol");

    // ImgBB share pages are not image files. Resolve their og:image URL.
    if (parsed.hostname === "ibb.co" || parsed.hostname.endsWith(".ibb.co")) {
      const page = await fetch(parsed.href, {
        headers: { "user-agent": "Mozilla/5.0 {{BOTNAME}}Bot/3.0" },
        signal: AbortSignal.timeout(15000)
      });
      if (!page.ok) throw new Error("ImgBB page could not be opened (HTTP " + page.status + ").");
      const html = await page.text();
      const match = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i)
        || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i);
      if (!match?.[1]) throw new Error("ImgBB did not provide a direct image link. Check that the image is public.");
      imageUrl = new URL(match[1].replace(/&amp;/g, "&"), parsed.href).href;
    } else {
      imageUrl = parsed.href;
    }

    const check = await fetch(imageUrl, {
      method: "GET",
      headers: { range: "bytes=0-0", "user-agent": "Mozilla/5.0 {{BOTNAME}}Bot/3.0" },
      signal: AbortSignal.timeout(15000)
    });
    const type = check.headers.get("content-type") || "";
    if (!check.ok || !type.toLowerCase().startsWith("image/")) {
      throw new Error("That link does not return an image file. Use a public JPG, PNG, WEBP or GIF image link.");
    }
  } catch (error) {
    await sock.sendMessage(jid, {
      text: "❌ I couldn't use that menu image link.\n\n" + (error?.message || "Please check the URL and try again.")
    }, { quoted: message });
    return;
  }

  settings.menuImage = imageUrl;
  saveSettings(settings);
  await sock.sendMessage(jid, {
    text: "✅ {{BOTNAME}} menu image saved successfully.\n\n🖼️ ImgBB link resolved and checked.\nSend .menu to preview it."
  }, { quoted: message });
});
