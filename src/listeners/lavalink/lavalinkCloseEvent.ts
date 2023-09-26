import { ApplyOptions } from "@sapphire/decorators";
import { Listener, ListenerOptions, container } from "@sapphire/framework";

@ApplyOptions<ListenerOptions>({
    emitter: container.client.manager.shoukaku,
    event: "close"
})

export class lavalinkEvent extends Listener {
    public async run(name: string, code: any, reason: string) {
        this.container.logger.warn(`❓ Lavalink ${name}: Closed, Code ${code}, Reason ${reason || 'No reason'}`)
    }
}