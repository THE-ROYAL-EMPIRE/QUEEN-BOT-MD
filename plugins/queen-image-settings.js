import { registerCommand } from "../lib/command.js";
import { settings, saveSettings } from "../lib/database.js";
import { saveChatImage, imageReply } from "../lib/queen-images.js";

for (const [name, kind, key] of [
  ["setmenuimage", "menu", "menuImage"],
  ["setalive", "alive", "aliveImage"]
]) {
  registerCommand({ name, category: "settings", ownerOnly: true,
    description: "Set the " + kind + " image by replying to an image" },
    async ({ sock, message, args = [] }) => {
      const send = (title, lines) => sock.sendMessage(message.key.remoteJid,
        { text: imageReply(title, lines) }, { quoted: message });
      try {
        const input = args.join(" ").trim();
        let value;
        if (input && (input.startsWith("https://") || input.startsWith("http://"))) {
          const url = new URL(input);
          const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
          if (!response.ok || !response.headers.get("content-type")?.startsWith("image/"))
            throw new Error("Please use a direct image URL or reply to an image.");
          value = url.href;
        } else {
          value = await saveChatImage(sock, message, kind);
        }
        settings[key] = value;
        saveSettings(settings);
        await send("🎀 " + kind + " image updated.", ["Your royal image has been saved."]);
      } catch (error) {
        await send("⚠️ image not changed.", [error.message || "Please try again."]);
      }
    });
}
for (const [name, key, kind] of [
  ["resetmenuimage", "menuImage", "menu"],
  ["resetalive", "aliveImage", "alive"]
]) {
  registerCommand({ name, category: "settings", ownerOnly: true, description: "Restore the default " + kind + " image" },
    async ({ sock, message }) => {
      settings[key] = kind === "menu"
        ? (process.env.MENU_IMAGE_URL || "https://raw.githubusercontent.com/THE-ROYAL-EMPIRE/Black-Beast-MD-Bot/main/assets/menu.jpg")
        : (process.env.ALIVE_IMAGE_URL || "");
      saveSettings(settings);
      await sock.sendMessage(message.key.remoteJid, { text: imageReply("🌹 " + kind + " image reset.", ["The default has been restored."]) }, { quoted: message });
    });
}
