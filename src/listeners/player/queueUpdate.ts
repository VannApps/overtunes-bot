import { ApplyOptions } from "@sapphire/decorators";
import { Listener, ListenerOptions, container } from "@sapphire/framework";
import { Events, KazagumoPlayer } from "kazagumo";
import { KazagumoQueueExtend } from "src/structures/kazagumoQueue";

@ApplyOptions<ListenerOptions>({
    emitter: container.client.manager,
    event: Events.QueueUpdate
})

export class trackEvent extends Listener {
    public async run(_player: KazagumoPlayer, _queue: KazagumoQueueExtend) {
    }
}