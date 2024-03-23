import { Kazagumo } from "kazagumo";
import { Connectors } from "shoukaku";
import { SapphireClient } from "@sapphire/framework";
import Spotify from 'kazagumo-spotify';

class KazagumoExtended extends Kazagumo {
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
            defaultSearchEngine: "youtube",
            send: (guildId, payload) => client.guilds.cache.get(guildId)?.shard.send(payload),
        }, new Connectors.DiscordJS(client), [
            {
                url: "jirayu-lavalink.rlss.in.th:2353",
                auth: "FuqW7CB2f8Kcwp36xADV5N",
                name: "main",
                secure: false
            }
        ]);
    }
}

export { KazagumoExtended };