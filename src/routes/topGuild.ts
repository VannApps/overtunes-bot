import { ApplyOptions } from '@sapphire/decorators';
import { Route, methods, type ApiRequest, type ApiResponse } from '@sapphire/plugin-api';
import { Client } from 'discord.js';

@ApplyOptions<Route.Options>({
    route: 'top-guilds'
})

export class UserRoute extends Route {
    public override async[methods.GET](_request: ApiRequest, response: ApiResponse) {
        const shard = await this.container.client.shard?.broadcastEval((client: Client) => {
            const minUsers = process.env.NODE_ENV === "development" ? 2 : 100000;

            return {
                guild: client.guilds.cache.filter(guild => guild.memberCount > minUsers).sort((a, b) => b.memberCount - a.memberCount).map(guild => ({
                    name: guild.name,
                    memberCount: guild.memberCount,
                    id: guild.id,
                    icon: guild.iconURL()
                }))
            }
        })!

        response.json({
            data: shard.map(s => s.guild).flat(1)
        });
    }
}
