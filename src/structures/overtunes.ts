import '@sapphire/plugin-hmr/register';
import { Connectors } from "shoukaku"
import { Kazagumo } from "kazagumo"
import { SapphireClient, LogLevel } from "@sapphire/framework";
import { Partials, GatewayIntentBits } from "discord.js";
import { join, resolve } from "path";
import { PrismaClient } from '@prisma/client'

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

    public override manager = new Kazagumo({
        defaultSearchEngine: "soundcloud",
        send: (guildId, payload) => {
            const guild = this.guilds.cache.get(guildId);
            if (guild) guild.shard.send(payload);
        },
    }, new Connectors.DiscordJS(this), [
        {
            url: "89.163.150.148:2333",
            auth: "overtunesPrivateLavalink",
            name: "main",
            secure: false
        }
    ]);

    public override database = new PrismaClient()
}

declare module "@sapphire/framework" {
    export interface SapphireClient {
        manager: Kazagumo,
        database: PrismaClient
    }
}

export default Overtunes

