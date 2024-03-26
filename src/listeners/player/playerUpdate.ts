import { playerData } from "#typings/playerData";
import { ApplyOptions } from "@sapphire/decorators";
import { Listener, ListenerOptions, container } from "@sapphire/framework";
import { Events, KazagumoPlayer } from "kazagumo";

@ApplyOptions<ListenerOptions>({
    emitter: container.client.manager,
    event: Events.PlayerUpdate
})

export class trackEvent extends Listener {
    public async run(player: KazagumoPlayer) {
        const playerCache = JSON.parse(await this.container.client.cache.hget(`player:${player.guildId}`, "creating") as string)

        if (playerCache.creating) return;

        this.container.client.cache.hset(`player:${player.guildId}`, {
            current: JSON.stringify({
                ...player.queue.current?.getRaw(),
                requester: player.queue.current?.requester
            }),
            previous: JSON.stringify(player.queue.previous.map(t => ({
                ...t.getRaw(),
                requester: t.requester
            }))),
            playerData: JSON.stringify({
                position: player.position,
                data: Array.from(player.data, ([name, value]) => ({ name, value })).filter(data => data.name !== playerData.playerTimeout)
            }),
            queue: JSON.stringify(player.queue.map(t => ({
                ...t.getRaw(),
                requester: t.requester
            })))
        })
    }
}