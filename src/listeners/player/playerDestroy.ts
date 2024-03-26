import { ApplyOptions } from "@sapphire/decorators";
import { Listener, ListenerOptions, container } from "@sapphire/framework";
import { Events, KazagumoPlayer } from "kazagumo";

@ApplyOptions<ListenerOptions>({
    emitter: container.client.manager,
    event: Events.PlayerDestroy
})

export class trackEvent extends Listener {
    public async run(player: KazagumoPlayer) {
        await this.container.client.cache.del(`player:${player.guildId}`)
    }
}