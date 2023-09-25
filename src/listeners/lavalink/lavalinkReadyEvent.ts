import { ApplyOptions } from "@sapphire/decorators";
import { Listener, ListenerOptions, container } from "@sapphire/framework";

@ApplyOptions<ListenerOptions>({
    emitter: container.client.manager.shoukaku,
    event: "ready"
})

export class lavalinkReady extends Listener {
    public async run(name: string) {
        this.container.logger.info(`🎵 Lavalink ${name} ready`)
    }
}