import '@sapphire/plugin-hmr/register';
import { SapphireClient, LogLevel } from "@sapphire/framework";
import { Partials, GatewayIntentBits } from "discord.js";
import { join, resolve } from "path";

class Overtunes extends SapphireClient {
    public constructor() {
        super({
            loadMessageCommandListeners: true,
            allowedMentions: {
                users: [],
                repliedUser: false,
                roles: [],
            },
            shards: 'auto',
            intents: [
                GatewayIntentBits.GuildVoiceStates,
                GatewayIntentBits.Guilds,
                GatewayIntentBits.GuildMessages,
                GatewayIntentBits.GuildMessageReactions,
                GatewayIntentBits.GuildEmojisAndStickers
            ],
            partials: [
                Partials.Channel,
                Partials.Reaction,
                Partials.Message
            ],
            defaultCooldown: {
                delay: 5000,
                limit: 2
            },
            typing: false,
            failIfNotExists: true,
            baseUserDirectory: resolve(join(__dirname, "..")),
            caseInsensitivePrefixes: true,
            caseInsensitiveCommands: true,
            logger: {
                level: LogLevel.Debug
            },
        });
    }


}

export default Overtunes

