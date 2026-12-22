import {
  registerCommand
} from "../../lib/command.js";

import { reply, queenTiny } from "../../lib/message.js";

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
┃ 🌸 ${queenTiny("version")} : ${config.VERSION}
┃ 🎀 ${queenTiny("mode")} : ${queenTiny(settings.mode)}
┃ 🌺 ${queenTiny("auto status view")} : ${queenTiny(settings.autoViewStatus ? "on" : "off")}
┃ ♡ ${queenTiny("auto status react")} : ${queenTiny(settings.autoReactStatus ? "on" : "off")}
┃ 💌 ${queenTiny("status emoji")} : ${queenTiny(settings.statusEmoji)}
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
