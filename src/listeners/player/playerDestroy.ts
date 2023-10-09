import { ApplyOptions } from "@sapphire/decorators";
import { Listener, ListenerOptions, container } from "@sapphire/framework";
import { KazagumoPlayer } from "kazagumo";

@ApplyOptions<ListenerOptions>({
    emitter: container.client.manager,
    event: "playerDestroy"
})

export class trackEvent extends Listener {
    public async run(player: KazagumoPlayer) {
        this.container.client.playerCache.del(player.guildId)
    }
}