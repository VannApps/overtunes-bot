import { ApplyOptions } from '@sapphire/decorators';
import { Route, methods, type ApiRequest, type ApiResponse } from '@sapphire/plugin-api';

interface INodeStats {
    name: string;
    cpu: {
        cores: number;
        systemLoad: number;
        lavalinkLoad: number;
    } | undefined;
    memory: {
        reservable: number;
        used: number;
        free: number;
        allocated: number;
    } | undefined;
    uptime: number | undefined;
    players: number | undefined;
    playingPlayers: number | undefined;
}

@ApplyOptions<Route.Options>({
    route: 'node'
})

export class UserRoute extends Route {
    public override async[methods.GET](_request: ApiRequest, response: ApiResponse) {
        const nodeStats: INodeStats[] = [];

        this.container.client.manager.shoukaku.nodes.forEach((node) => {
            nodeStats.push({
                name: node.name,
                cpu: node.stats?.cpu,
                memory: node.stats?.memory,
                uptime: node.stats?.uptime,
                players: node.stats?.players,
                playingPlayers: node.stats?.playingPlayers,
            })
        })

        response.json({
            data: nodeStats
        });
    }
}
