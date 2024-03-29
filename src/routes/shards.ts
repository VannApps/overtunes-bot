import { ApplyOptions } from '@sapphire/decorators';
import { Route, methods, type ApiRequest, type ApiResponse } from '@sapphire/plugin-api';
import { Client } from 'discord.js';

@ApplyOptions<Route.Options>({
    route: 'shards'
})

export class UserRoute extends Route {
    public override async[methods.GET](_request: ApiRequest, response: ApiResponse) {
        const shard = await this.container.client.shard?.broadcastEval((client: Client) => {
            return {
                shardId: client.shard?.ids[0],
                status: client.ws.status,
                ping: client.ws.ping,
                guildSize: client.guilds.cache.size,
                channelSize: client.channels.cache.size,
                members: client.guilds.cache.reduce((a, g) => a + g.memberCount, 0),
                uptime: client.uptime,
                memUsage: process.memoryUsage().heapUsed / 1024 / 1024,
            }
        })!

        response.json({
            data: shard?.map((userData) => (userData))
        });
    }
}
