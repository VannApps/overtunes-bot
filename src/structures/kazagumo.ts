import { Kazagumo } from "kazagumo";
import { Connectors } from "shoukaku";
import { SapphireClient } from "@sapphire/framework";
import { KazagumoPlayerExtend } from "./kazagumoPlayer";
import { plugins } from "./kazagumoPlugins";


class KazagumoExtend extends Kazagumo {
    public constructor(client: SapphireClient) {
        super({
            plugins: plugins,
            extends: {
                player: KazagumoPlayerExtend
            },
            defaultSearchEngine: "youtube_music",
            send: (guildId, payload) => client.guilds.cache.get(guildId)?.shard.send(payload),
        }, new Connectors.DiscordJS(client), [
            {
                url: "209.126.3.140:2333",
                auth: "overtunesPrivateLavalink",
                name: "lavalink",
                secure: false,
            },
            {
                url: "209.126.3.140:2334",
                auth: "overtunesPrivateLavalink",
                name: "lavalink-2",
                secure: false,
            }
        ], {
            resume: true,
            resumeTimeout: 3600,
            moveOnDisconnect: true,
            resumeByLibrary: true,
            reconnectInterval: 10,
            reconnectTries: 30,
        });
    }
}

export { KazagumoExtend };
