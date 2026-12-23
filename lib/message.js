import {
  config
} from "../config.js";

import { settings } from "./database.js";


export function unwrapMessage(
  message
) {

  if (!message) {
    return {};
  }


  if (
    message.ephemeralMessage
      ?.message
  ) {

    return unwrapMessage(
      message
        .ephemeralMessage
        .message
    );
  }


  if (
    message
      .viewOnceMessage
      ?.message
  ) {

    return unwrapMessage(
      message
        .viewOnceMessage
        .message
    );
  }


  if (
    message
      .viewOnceMessageV2
      ?.message
  ) {

    return unwrapMessage(
      message
        .viewOnceMessageV2
        .message
    );
  }


  return message;
}


export function getText(
  message
) {

  const msg =
    unwrapMessage(
      message
    );


  return (

    msg.conversation ||

    msg.extendedTextMessage
      ?.text ||

    msg.imageMessage
      ?.caption ||

    msg.videoMessage
      ?.caption ||

    msg.documentMessage
      ?.caption ||

    msg.buttonsResponseMessage
      ?.selectedButtonId ||

    msg.listResponseMessage
      ?.singleSelectReply
      ?.selectedRowId ||

    ""
  );
}


export function normalizeNumber(
  jid = ""
) {

  return jid
    .split("@")[0]
    .split(":")[0]
    .replace(
      /[^0-9]/g,
      ""
    );
}


export function getSender(
  message
) {

  return (

    message.key
      ?.participant ||

    message.key
      ?.remoteJid ||

    ""
  );
}


export function isOwner(
  message
) {

  if (
    message.key?.fromMe
  ) {

    return true;
  }


  const ownerNumber = normalizeNumber(settings.ownerNumber || config.OWNER_NUMBER);
  const senderNumbers = [
    message.key?.participant, message.key?.participantAlt,
    message.participant, message.key?.remoteJid
  ].filter(Boolean).map(normalizeNumber).filter(Boolean);
  return senderNumbers.includes(ownerNumber) ||
    senderNumbers.some(number => (settings.sudo || []).map(normalizeNumber).includes(number));
}


export function isGroup(
  jid = ""
) {

  return jid.endsWith(
    "@g.us"
  );
}


// Queen-only presentation. Keep URLs, command names and WhatsApp mentions intact.
// Queen-wide tiny lettering. Convert both lowercase and uppercase ASCII letters,
// while leaving URLs and WhatsApp mentions untouched.
const tinyLetters = "ᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖᑫʳˢᵗᵘᵛʷˣʸᶻ";
const tinyMap = Object.fromEntries(Array.from("abcdefghijklmnopqrstuvwxyz").map((c, i) => [c, Array.from(tinyLetters)[i]]));
const tinyCaps = Object.fromEntries(Array.from("ABCDEFGHIJKLMNOPQRSTUVWXYZ").map((c, i) => [c, tinyMap[c.toLowerCase()]]));
export function queenTiny(value) {
  return String(value ?? "").replace(/https?:\\/\\/[^\\s]+|@[\\p{L}\\p{N}_]+|[a-zA-Z]/gu, token => {
    if (token.startsWith("http://") || token.startsWith("https://") || token.startsWith("@")) return token;
    return tinyCaps[token] || tinyMap[token] || token;
  });
}
const acknowledgements = [
  "♡ ᵃˢ ʸᵒᵘ ʷⁱˢʰ, ᵐʸ ᑫᵘᵉᵉⁿ. 🎀",
  "♡ ᵃᵗ ʸᵒᵘʳ ˢᵉʳᵛⁱᶜᵉ, ᵐʸ ᑫᵘᵉᵉⁿ. 🌹",
  "♡ ᵃⁿʸᵗʰⁱⁿᵍ ᶠᵒʳ ʸᵒᵘ, ᵐʸ ᑫᵘᵉᵉⁿ. 💗",
  "♡ ᶜᵉʳᵗᵃⁱⁿˡʸ, ʸᵒᵘʳ ᴿᵒʸᵃˡ ᴹᵃʲᵉˢᵗʸ. 👑"
];
const queenQuotes = [
  "❝ ᵃ ᵠᵘᵉᵉⁿ ᵐᵒᵛᵉˢ ʷⁱᵗʰ ᵍʳᵃᶜᵉ. ❞ 🌹",
  "❝ ˢᵒᶠᵗ ʰᵉᵃʳᵗ, ˢᵗʳᵒⁿᵍ ᵇᵒᵘⁿᵈᵃʳⁱᵉˢ. ❞ 👑",
  "❝ ʳᵉˢᵖᵉᶜᵗ ⁱˢ ᵃˡʷᵃʸˢ ʳᵒʸᵃˡ. ❞ 🌸"
];
let lastAck = -1, lastQuote = -1;
function nextItem(items, last) {
  if (items.length < 2) return 0;
  return (last + 1 + Math.floor(Math.random() * (items.length - 1))) % items.length;
}
export function queenQuote() {
  lastQuote = nextItem(queenQuotes, lastQuote);
  return queenQuotes[lastQuote];
}
export function formatQueenBotText(value) {
  let body = String(value ?? "").trim();
  if (!body) return body;
  // Menus and explicit protection frames are already styled; never wrap twice.
  if (body.startsWith("╭─ ♛") || body.startsWith("ᵃˡᵉʳᵗ,") || body.startsWith("♡ ᵃˡᵉʳᵗ,")) return queenTiny(body);
  body = body.replace(/\bking[ -]?bot\b/gi, "Queen Bot")
    .replace(/\n{3,}/g, "\n\n").trim();
  lastAck = nextItem(acknowledgements, lastAck);
  const lines = body.split("\n").filter(line => !/^\s*❝.*❞/.test(line)).filter(line => line.trim());
  const content = lines.map(line => "┃ " + queenTiny(line.trim())).join("\n");
  return acknowledgements[lastAck] + "\n╭─ ♛ ᑫᵘᵉᵉⁿ ᴮᵒᵗ ♛ ─╮\n" +
    content + "\n╰━━━━━━━━━━━━╯\n" + queenQuote();
}
export async function reply(sock, message, text) {
  return await sock.sendMessage(message.key.remoteJid, { text }, { quoted: message });
}
