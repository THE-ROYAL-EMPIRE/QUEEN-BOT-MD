import {
  registerCommand
} from "../../lib/command.js";

import {
  reply
} from "../../lib/message.js";

import {
  config
} from "../../config.js";

import {
  settings
} from "../../lib/database.js";


registerCommand(
  {
    name: "alive",
    category: "general",
    description: "Check whether bot is online"
  },

  async ({
    sock,
    message
  }) => {

    const text =
(settings.aliveText ||
`╭─ ♛ ᑫᵘᵉᵉⁿ ᴮᵒᵗ ♛ ─╮
┃ 🌸 version : ${config.VERSION}
┃ 🎀 mode : ${settings.mode}
┃ 🌺 auto status view : ${settings.autoViewStatus ? "ON" : "OFF"}
┃ ♡ auto status react : ${settings.autoReactStatus ? "ON" : "OFF"}
┃ 💌 status emoji : ${settings.statusEmoji}
╰━━━━━━━━━━━━╯
❝ ᵃ ᵠᵘᵉᵉⁿ ᵐᵒᵛᵉˢ ʷⁱᵗʰ ᵍʳᵃᶜᵉ. ❞ 🌹`)

    if (settings.aliveImage) {
      await sock.sendMessage(
        message.key.remoteJid,
        {
          image: { url: settings.aliveImage },
          caption: text
        },
        { quoted: message }
      );
    } else {
      await reply(
        sock,
        message,
        text
      );
    }
  }
);
