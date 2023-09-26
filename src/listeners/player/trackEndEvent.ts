import { ApplyOptions } from "@sapphire/decorators";
import { Listener, ListenerOptions, container } from "@sapphire/framework";
import { KazagumoPlayer } from "kazagumo";

@ApplyOptions<ListenerOptions>({
    emitter: container.client.manager,
    event: "playerEnd"
})

export class trackEvent extends Listener {
    public async run(player: KazagumoPlayer) {
        if (!player.playing && !player.paused) player.play();

        if (player.data.get("lastMessage")) {
            player.data.get("lastMessage").delete();
        }
    }
}