import { ApplyOptions } from "@sapphire/decorators";
import { Listener, ListenerOptions, container } from "@sapphire/framework";
import { Events, KazagumoPlayer } from "kazagumo";
import { KazagumoQueueExtend } from "src/structures/kazagumoQueue";

@ApplyOptions<ListenerOptions>({
    emitter: container.client.manager,
    event: Events.QueueUpdate
})

export class trackEvent extends Listener {
    public async run(player: KazagumoPlayer, queue: KazagumoQueueExtend) {
        const creating = await this.container.client.cache.hget(`player:${player.guildId}`, "creating")

        if (creating) return;

        if (!queue.length) {
            return this.container.client.cache.hset(`player:${player.guildId}`, {
                queue: JSON.stringify([])
            })
        }

        return this.container.client.cache.hset(`player:${player.guildId}`, {
            queue: JSON.stringify(queue.map(t => ({
                ...t.getRaw(),
                requester: t.requester
            })))
        })
    }
}