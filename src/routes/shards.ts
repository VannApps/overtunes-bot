import { ApplyOptions } from '@sapphire/decorators';
import { Route, methods, type ApiRequest, type ApiResponse } from '@sapphire/plugin-api';
import prettyMilliseconds from '#lib/prettyMillisecond';
import { Client } from 'discord.js';

@ApplyOptions<Route.Options>({ route: 'shards' })
export class UserRoute extends Route {
    public override async[methods.GET](_request: ApiRequest, response: ApiResponse) {
        const shard = await this.container.client.shard?.broadcastEval((client: Client) => {
            return [client.shard?.ids, client.ws.status, client.ws.ping, client.guilds.cache.size, client.uptime, process.memoryUsage().heapUsed / 1024 / 1024, client.guilds.cache]
        })

        response.json({
            data: shard?.map((userData) => ({
                shard: userData[0],
                ping: userData[2],
                guilds: userData[3],
                uptime: userData[4] ? prettyMilliseconds(userData[4] as number) : "Just online",
                memoryUsage: (userData[5] as number).toFixed(2)
            }))
        });
    }
}
