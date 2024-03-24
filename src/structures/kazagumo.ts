import { CreatePlayerOptions, Kazagumo, KazagumoPlayer } from "kazagumo";
import { Connectors } from "shoukaku";
import { SapphireClient } from "@sapphire/framework";
import Spotify from 'kazagumo-spotify';
import redis from 'ioredis';
import { KazagumoPlayerExtend } from "./kazagumoPlayer";

class KazagumoExtend extends Kazagumo {
    public cache: redis;
    public override players: Map<string, KazagumoPlayerExtend>;

    public constructor(client: SapphireClient) {
        super({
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
            extends: {
                player: KazagumoPlayerExtend,
            },
            defaultSearchEngine: "youtube_music",
            send: (guildId, payload) => client.guilds.cache.get(guildId)?.shard.send(payload),
        }, new Connectors.DiscordJS(client), [
            {
                url: "154.38.172.121:2333",
                auth: "overtunesPrivateLavalink",
                name: "main",
                secure: false,
            }
        ], {
            resume: true,
            resumeTimeout: 3600,
            moveOnDisconnect: true,
            resumeByLibrary: true,
        });

        this.players = new Map<string, KazagumoPlayerExtend>();
        this.cache = new redis('rediss://default:AVNS_jhL9GplsOAf5PJvlIAo@redis-2f5b64b9-stevanvincent05-59bf.a.aivencloud.com:15394');
    }

    override createPlayer<T extends KazagumoPlayer>(options: CreatePlayerOptions): Promise<KazagumoPlayer | T> {
        this.cache.set(`player:${options.guildId}`, JSON.stringify(options));
        const player = super.createPlayer(options);

        return player
    }

    override destroyPlayer(guildId: string): void {
        this.cache.del(`player:${guildId}`);
        super.destroyPlayer(guildId);
    }

    override getPlayer<T extends KazagumoPlayer>(guildId: string): KazagumoPlayer | T | undefined {
        const player = super.getPlayer(guildId);

        return player;
    }
}

export { KazagumoExtend };