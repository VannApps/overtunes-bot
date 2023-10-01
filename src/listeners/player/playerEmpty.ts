import { ApplyOptions } from "@sapphire/decorators";
import { Listener, ListenerOptions, container } from "@sapphire/framework";
import { KazagumoPlayer } from "kazagumo";
import { playerData } from "../../types/playerData";

@ApplyOptions<ListenerOptions>({
    emitter: container.client.manager,
    event: "playerEmpty"
})

export class trackEvent extends Listener {
    public async run(player: KazagumoPlayer) {
        if (player.data.get(playerData.lastMessage)) {
            player.data.get(playerData.lastMessage).delete();
        }
    }
}