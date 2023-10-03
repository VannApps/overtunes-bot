import '@sapphire/plugin-hmr/register';
import { Connectors } from "shoukaku";
import { Kazagumo } from "kazagumo";
import { SapphireClient, LogLevel, container } from "@sapphire/framework";
import { Partials, GatewayIntentBits, ActivityType } from "discord.js";
import { join, resolve } from "path";
import { PrismaClient } from '@prisma/client';
import Spotify from 'kazagumo-spotify';

class Overtunes extends SapphireClient {
    public constructor() {
        super({
            loadMessageCommandListeners: true,
            allowedMentions: {
                users: [],
                repliedUser: false,
                roles: [],
            },
            intents: [
                GatewayIntentBits.GuildVoiceStates,
                GatewayIntentBits.Guilds,
                GatewayIntentBits.GuildMessages,
                GatewayIntentBits.GuildMessageReactions,
                GatewayIntentBits.GuildEmojisAndStickers
            ],
            api: {
                origin: "*",
                listenOptions: {
                    port: 3003
                },
                prefix: "/"
            },
            partials: [
                Partials.Channel,
                Partials.Reaction,
                Partials.Message
            ],
            defaultCooldown: {
                delay: 5000,
                limit: 2
            },
            presence: {
                status: "online",
                activities: [
                    {
                        name: "/play 🎵",
                        type: ActivityType.Listening,
                    },
                ]
            },
            typing: false,
            failIfNotExists: true,
            baseUserDirectory: resolve(join(__dirname, "..")),
            caseInsensitivePrefixes: true,
            caseInsensitiveCommands: true,
            logger: {
                level: process.env.NODE_ENV === "development" ? LogLevel.Debug : LogLevel.Info
            },
        });

        container.client = this;
    }

    public manager = new Kazagumo({
        plugins: [
            new Spotify({
                clientId: '93f4dd8ea4d94be685591fa4c36e735c',
                clientSecret: '314b997a5f8f49abaadd14dcb0a8aabd',
                playlistPageLimit: 1,
                albumPageLimit: 1,
                searchLimit: 10,
                searchMarket: 'US',
            }),
        ],
        defaultSearchEngine: "youtube_music",
        send: (guildId, payload) => this.guilds.cache.get(guildId)?.shard.send(payload),
    }, new Connectors.DiscordJS(this), [
        {
            url: "89.163.150.148:2333",
            auth: "overtunesPrivateLavalink",
            name: "main",
            secure: false
        }
    ]);

    public database = new PrismaClient()

    public guildSetting = async (guildId: string) => {
        return this.database.guild.upsert({
            where: {
                guildId: guildId
            },
            create: {
                guildId: guildId
            },
            update: {},
            include: {
                settings: true
            }
        }).then(data => {
            return data
        })
    }
}

declare module "@sapphire/pieces" {
    type SapphireClient = Overtunes;

    interface Container {
        client: SapphireClient;
    }
}

export default Overtunes;
