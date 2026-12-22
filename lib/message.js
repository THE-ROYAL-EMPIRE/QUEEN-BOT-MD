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
const tinyMap = Object.fromEntries(Array.from("abcdefghijklmnopqrstuvwxyz").map((c,i) => [c, Array.from("ᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖᑫʳˢᵗᵘᵛʷˣʸᶻ")[i]]));
const tinyCaps = {A:"ᴬ",B:"ᴮ",D:"ᴰ",E:"ᴱ",G:"ᴳ",H:"ᴴ",I:"ᴵ",J:"ᴶ",K:"ᴷ",L:"ᴸ",M:"ᴹ",N:"ᴺ",O:"ᴼ",P:"ᴾ",Q:"ᑫ",R:"ᴿ",T:"ᵀ",U:"ᵁ",V:"ⱽ",W:"ᵂ"};
export function queenTiny(value) {
  return String(value ?? "").replace(/https?:\/\/[^\s]+|@[\p{L}\p{N}_]+|\.[a-z][\w-]*|[a-zA-Z]/gu, token => {
    if (token.length > 1) return token;
    return tinyCaps[token] || tinyMap[token.toLowerCase()] || token;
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
  if (body.startsWith("╭─ ♛") || body.startsWith("ᵃˡᵉʳᵗ,") || body.startsWith("♡ ᵃˡᵉʳᵗ,")) return body;
  body = body.replace(/\bking[ -]?bot\b/gi, "Queen Bot")
    .replace(/\n{3,}/g, "\n\n").trim();
  const strict = /warning|violation|prohibited|not allowed|only (?:group )?admins|kick failed|removed from the group/i.test(body);
  if (strict) return queenTiny(body);
  lastAck = nextItem(acknowledgements, lastAck);
  const lines = body.split("\n").filter(line => !/^\s*❝.*❞/.test(line));
  const content = lines.join("\n").replace(/\n{2,}/g, "\n").trim();
  return acknowledgements[lastAck] + "\n" + queenTiny(content) + "\n" + queenQuote();
}
// Compatibility name for existing callers; the Queen formatter is applied once at send time.
export const formatKingBotText = formatQueenBotText;
export async function reply(sock, message, text) {
  return await sock.sendMessage(message.key.remoteJid, { text }, { quoted: message });
}
