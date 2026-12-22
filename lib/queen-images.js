import fs from "node:fs";
import path from "node:path";
import { downloadMediaMessage } from "@whiskeysockets/baileys";
import { config } from "../config.js";
import { unwrapMessage, queenTiny, queenQuote } from "./message.js";

export async function sendSavedImage(sock, jid, image, caption, quoted) {
  const source = image.startsWith("http://") || image.startsWith("https://")
    ? { url: image } : fs.readFileSync(image);
  return sock.sendMessage(jid, { image: source, caption }, { quoted });
}
export function imageReply(title, lines) {
  return "♡ " + queenTiny("at your service, my queen.") + " 🎀\n╭─ ♛ ᑫᵘᵉᵉⁿ ᴮᵒᵗ ♛ ─╮\n" +
    [title, ...lines].map(x => "┃ " + queenTiny(x)).join("\n") + "\n╰━━━━━━━━━━━━╯\n" + queenQuote();
}
export async function saveChatImage(sock, message, kind) {
  const content = unwrapMessage(message.message);
  const ctx = content.extendedTextMessage?.contextInfo || content.imageMessage?.contextInfo ||
    content.videoMessage?.contextInfo || content.documentMessage?.contextInfo;
  const quoted = ctx?.quotedMessage;
  const source = content.imageMessage ? message : quoted && unwrapMessage(quoted).imageMessage
    ? { key: { remoteJid: message.key.remoteJid, id: ctx.stanzaId, participant: ctx.participant }, message: quoted } : null;
  if (!source) throw new Error("Reply to an image or send an image with the command as its caption.");
  const buffer = await downloadMediaMessage(source, "buffer", {}, {
    logger: sock.logger,
    reuploadRequest: sock.updateMediaMessage
  });
  if (!buffer?.length) throw new Error("The image could not be downloaded. Please resend it.");
  const dir = path.join(config.DATA_PATH, "queen-images");
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, kind + "-" + Date.now() + ".img");
  fs.writeFileSync(file, buffer);
  return file;
}
