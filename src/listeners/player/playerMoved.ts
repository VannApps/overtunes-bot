import { ApplyOptions } from "@sapphire/decorators";
import { Listener, ListenerOptions, container } from "@sapphire/framework";
import { Events, KazagumoPlayer } from "kazagumo";

@ApplyOptions<ListenerOptions>({
    emitter: container.client.manager,
    event: Events.PlayerMoved
})

export class trackEvent extends Listener {
    public async run(player: KazagumoPlayer, state: "JOINED" | "LEFT" | "MOVED", { newChannelId }: { oldChannelId: string, newChannelId: string }) {
        if (state === "LEFT") {
            await player.destroy().catch(() => { });
        }

        if (state === "MOVED") {
            player.setVoiceChannel(newChannelId)
        }
    }
}