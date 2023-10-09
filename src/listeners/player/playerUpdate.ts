import { ApplyOptions } from "@sapphire/decorators";
import { Listener, ListenerOptions, container } from "@sapphire/framework";
import { KazagumoPlayer } from "kazagumo";

@ApplyOptions<ListenerOptions>({
    emitter: container.client.manager,
    event: "playerUpdate"
})

export class trackEvent extends Listener {
    public async run(player: KazagumoPlayer) {
        await this.container.client.playerCache.set(player)
    }
}