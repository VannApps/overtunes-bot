require('dotenv').config()
import '@sapphire/plugin-hmr/register';
import { Connectors, Track } from "shoukaku";
import { Kazagumo, KazagumoPlayer, KazagumoTrack } from "kazagumo";
import { SapphireClient, LogLevel, container } from "@sapphire/framework";
import { Partials, GatewayIntentBits, ActivityType } from "discord.js";
import { join, resolve } from "path";
import Spotify from 'kazagumo-spotify';
import { Redis } from 'ioredis';
import { playerCache } from '../types/playerCache';
import { TGuildSetting } from '../types/guildSetting';
import { playerData } from '../types/playerData';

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
                level: process.env.NODE_ENV !== 'production' ? LogLevel.Debug : LogLevel.Info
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
            url: "154.38.172.121:2333",
            auth: "overtunesPrivateLavalink",
            name: "main",
            secure: false
        }
    ]);

    private playerCacheRedis = new Redis(process.env.REDIS_URL as string)

    public playerCache = {
        set: async (player: KazagumoPlayer): Promise<KazagumoPlayer> => {
            const data: playerCache = {
                guildId: player.guildId,
                voiceId: player.voiceId as string,
                textId: player.textId,
                queue: player.queue.length ? player.queue.map(track => (this.convertKazagumoTrackToTrack(track))) : null,
                data: Array.from(player.data, ([name, value]) => ({ name, value })).filter(data => data.name !== playerData.playerTimeout),
                filters: player.filters,
                current: player.queue.current ? this.convertKazagumoTrackToTrack(player.queue.current!) : null,
                previous: player.queue.previous ? this.convertKazagumoTrackToTrack(player.queue.previous!) : null,
                currentLength: player.queue.current?.length,
            }

            await this.playerCacheRedis.set(`player:${player.guildId}`, JSON.stringify(data))

            return player
        },
        get: async (guildId: string): Promise<playerCache> => {
            const data = await this.playerCacheRedis.get(`player:${guildId}`) as string

            const parsedData: playerCache = JSON.parse(data)

            return parsedData
        },
        getAll: async (): Promise<string[]> => {
            const data = (await this.playerCacheRedis.keys("*")).filter(res => res.includes("player:"))

            return data.map(val => (val.replace("player:", "")))
        },
        del: async (guildId: string): Promise<void> => {
            await this.playerCacheRedis.del(`player:${guildId}`)

            return;
        }
    }

    public convertKazagumoTrackToTrack(track: KazagumoTrack | Track): Track {
        if ((track as Track).info) return track as Track;
        track = track as KazagumoTrack;
        return {
            track: track.track,
            info: {
                isSeekable: track.isSeekable,
                isStream: track.isStream,
                title: track.title,
                uri: track.uri,
                identifier: track.identifier,
                sourceName: track.sourceName,
                author: track.author ?? '',
                length: track.length ?? 0,
                position: track.position ?? 0,
            },
            requester: track.requester
        };
    }

    public guildSetting = async (guildId: string): Promise<TGuildSetting> => {
        return fetch(`${process.env.API_BASE_URL}/guild/${guildId}`, {
            method: "get",
            headers: {
                "Authorization": process.env.API_AUTH as string
            }
        }).then(async (data) => {
            if (data.status === 404) {
                return fetch(`${process.env.API_BASE_URL}/guild/${guildId}`, {
                    method: "put",
                    headers: {
                        "Authorization": process.env.API_AUTH as string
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
