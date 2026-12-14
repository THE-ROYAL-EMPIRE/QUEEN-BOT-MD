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
`Hey beautiful souls, your Queen is online and glowing. 🩷🎀

💗 Version: ${config.VERSION}
🎀 Mode: ${settings.mode}

🌸 Auto Status View: ${settings.autoViewStatus ? "ON" : "OFF"}
💞 Auto Status React: ${settings.autoReactStatus ? "ON" : "OFF"}
🩷 Status Emoji: ${settings.statusEmoji}

> “Sweet words, pretty vibes, and firm rules. Respect is always queen-worthy.” 💕🌸`)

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
