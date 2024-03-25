import { ApplyOptions } from "@sapphire/decorators";
import { Listener, ListenerOptions, container } from "@sapphire/framework";

@ApplyOptions<ListenerOptions>({
    emitter: container.client.manager.shoukaku,
    event: "disconnect"
})

export class lavalinkEvent extends Listener {
    public async run(name: string, _players: any, moved: boolean) {
        if (moved) return;

        this.container.logger.warn(`❓ Lavalink ${name}: Disconnected`)
    }
}