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


const QUEEN_HEARTS = ["🩷","💗","💕","💖","🌸","🎀","💞","🥹","🫶","✨"];
const QUEEN_ACKS = ["Anything for you, My Queen. 🩷","As you wish, My Queen. 🎀","At your service, Your Royal Majesty. 🌸","Certainly, Your Royal Majesty. 👑","With pleasure, My Queen. 💕","Of course, Your Royal Majesty. 💖","Your wish is my pleasure, My Queen. 🥹","Gladly, Your Royal Majesty. 🦢","Anything you wish, My Queen. ✨","I’m here for you, Your Royal Majesty. 🩷"];
const QUEEN_QUOTES = ["Soft heart, strong boundaries, pretty energy. 🎀","Kindness is lovely; respect is non-negotiable. 🩷","A little love makes every conversation sweeter. 💕","Elegance is in the way we treat each other. 🌸","Stay lovely, stay respectful, stay golden. 💖"];
function chooseRandom(items) { return items[Math.floor(Math.random() * items.length)]; }
export function formatKingBotText(value) {
 const body=String(value??"").trim(); if(!body)return body;
 const cleaned=body.replace(/^(?:ᴀᴛ ʏᴏᴜʀ ᴄᴏᴍᴍᴀɴᴅ, ᴍʏ ʟᴏʀᴅ\.? 👑|♛ .*? ♛)\s*/i,"").replace(/┏━━━.*?┓\n|┗━━━━━━━━.*?┛/g,"").replace(/^┃\s?/gm,"").replace(/❝.*?❞\s*(?:♜ ʀᴏʏᴀʟ ᴡɪꜱᴅᴏᴍ ⚜️)?/gs,"").replace(/\\n/g,"\n").trim();
 const strict=/protection|warning|violation|removed from the group|prohibited|only group admins|kick failed/i.test(cleaned);
 if(strict)return "🚨 𝐐𝐔𝐄𝐄𝐍'𝐒 𝐑𝐔𝐋𝐄𝐒 • 𝐍𝐎 𝐍𝐎𝐍𝐒𝐄𝐍𝐒𝐄 🚨\n\n"+cleaned+"\n\n⚠️ Respect the rules. This is your warning.";
 return chooseRandom(QUEEN_ACKS)+"\n\n"+(cleaned||"Command received, lovely. 🩷")+"\n\n"+chooseRandom(QUEEN_QUOTES)+" "+chooseRandom(QUEEN_HEARTS);
}
export async function reply(sock, message, text) {
  return await sock.sendMessage(
    message.key.remoteJid,
    { text: formatKingBotText(text) },
    { quoted: message }
  );
}
