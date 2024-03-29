import { ApplyOptions } from '@sapphire/decorators';
import { Route, methods, type ApiRequest, type ApiResponse } from '@sapphire/plugin-api';
import { Client } from 'discord.js';

@ApplyOptions<Route.Options>({
    route: 'stats'
})

export class UserRoute extends Route {
    public override async[methods.GET](_request: ApiRequest, response: ApiResponse) {
        const shard = await this.container.client.shard?.broadcastEval((client: Client) => {
            return {
                guildSize: client.guilds.cache.size,
                channelSize: client.channels.cache.size,
                members: client.guilds.cache.reduce((a, g) => a + g.memberCount, 0),
            }
        })!

        response.json({
            data: {
                guildSize: shard.reduce((a, g) => a + g.guildSize, 0),
                channelSize: shard.reduce((a, g) => a + g.channelSize, 0),
                members: shard.reduce((a, g) => a + g.members, 0),
            }
        });
    }
}
