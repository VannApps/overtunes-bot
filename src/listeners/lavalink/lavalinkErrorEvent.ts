import { ApplyOptions } from "@sapphire/decorators";
import { Listener, ListenerOptions, container } from "@sapphire/framework";

@ApplyOptions<ListenerOptions>({
    emitter: container.client.manager.shoukaku,
    event: "error"
})

export class lavalinkReady extends Listener {
    public async run(name: string, error: any) {
        this.container.logger.error(`❌ Lavalink ${name}: Error Caught,`, error)
    }
}