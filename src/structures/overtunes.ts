require('dotenv').config()
import '@sapphire/plugin-api/register';
import { SapphireClient, LogLevel, container } from "@sapphire/framework";
import { Partials, GatewayIntentBits, ActivityType } from "discord.js";
import { join, resolve } from "path";
import { TGuildSetting } from '#typings/guildSetting';
import { apiAuth, apiBaseUrl, dev, redisUrl } from '#config/env';
import { KazagumoExtend } from './kazagumo';
import { Redis } from 'ioredis';

declare module 'shoukaku' {
    interface Track {
        requester: any;
    }
}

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
            partials: [
                Partials.Channel,
                Partials.Reaction,
                Partials.Message
            ],
            api: {
                automaticallyConnect: false,
            },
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
            typing: true,
            failIfNotExists: true,
            baseUserDirectory: resolve(join(__dirname, "..")),
            caseInsensitivePrefixes: true,
            caseInsensitiveCommands: true,
            logger: {
                level: dev ? LogLevel.Debug : LogLevel.Info
            },
        });

        container.client = this;
    }

    public manager = new KazagumoExtend(this)

    public cache = new Redis(redisUrl!)

    public guildSetting = async (guildId: string): Promise<TGuildSetting> => {
        return fetch(`${apiBaseUrl}/guild/${guildId}`, {
            method: "get",
            headers: {
                "Authorization": apiAuth as string
            }
        }).then(async (data) => {
            if (data.status === 404) {
                return fetch(`${apiBaseUrl}/guild/${guildId}`, {
                    method: "put",
                    headers: {
                        "Authorization": apiAuth as string
                    }
                }).then(async (res) => {
                    const response = await res.json()
                    return response.data
                })
            }

            const response = await data.json()
            return response.data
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
