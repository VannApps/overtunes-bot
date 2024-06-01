require('dotenv').config()
import '#lib/setup';

import { SapphireClient, LogLevel, container } from "@sapphire/framework";
import { Partials, GatewayIntentBits, ActivityType, LimitedCollection, Collection } from "discord.js";
import { join, resolve } from "path";
import { TGuildSetting } from '#typings/guildSetting';
import { apiAuth, apiBaseUrl, dev, redisUrl } from '#config/env';
import { KazagumoExtend } from './kazagumo';
import { Redis } from 'ioredis';
import axios from 'axios';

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
            makeCache: manager => {
                if (["VoiceStateManager", "GuildManager", "GuildChannelManager", "ChannelManager", "RoleManager", "PermissionOverwriteManager", "GuildMemberManager", "ApplicationCommandManager"].includes(manager.name)) return new Collection();
                return new LimitedCollection({ maxSize: 0 });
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

    public api = {
        post: async <T>(path: string, body: any): Promise<T> => {
            return axios.post(`${apiBaseUrl}${path}`, body, {
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": apiAuth as string
                }
            }).then(async (res: { data: { data: T } }) => {
                return res.data.data
            })
        },
        get: async <T>(path: string): Promise<T> => {
            return axios.get(`${apiBaseUrl}${path}`, {
                headers: {
                    "Authorization": apiAuth as string
                }
            }).then(async (res: { data: { data: T } }) => {
                return res.data.data
            })
        },
        put: async <T>(path: string, body: any): Promise<T> => {
            return axios.put(`${apiBaseUrl}${path}`, body, {
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": apiAuth as string
                }
            }).then(async (res: { data: { data: T } }) => {
                return res.data.data
            })
        },
        delete: async <T>(path: string, data: any): Promise<T> => {
            return axios.delete(`${apiBaseUrl}${path}`, {
                headers: {
                    "Authorization": apiAuth as string
                },
                data
            }).then(async (res: { data: { data: T } }) => {
                return res.data.data
            })
        },
        patch: async <T>(path: string, body: any): Promise<T> => {
            return axios.patch(`${apiBaseUrl}${path}`, body, {
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": apiAuth as string
                }
            }).then(async (res: { data: { data: T } }) => {
                return res.data.data
            })
        }
    }

    public guildSetting = async (guildId: string): Promise<TGuildSetting> => {
        const data = await this.api.get<TGuildSetting>(`/guild/${guildId}`)

        return data
    }
}

declare module "@sapphire/pieces" {
    type SapphireClient = Overtunes;

    interface Container {
        client: SapphireClient;
    }
}

export default Overtunes;
