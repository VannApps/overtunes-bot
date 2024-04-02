import { ApplyOptions } from "@sapphire/decorators";
import { Listener, ListenerOptions, container } from "@sapphire/framework";
import { Events, KazagumoPlayer } from "kazagumo";
import { playerData } from "#typings/playerData";

@ApplyOptions<ListenerOptions>({
    emitter: container.client.manager,
    event: Events.PlayerEnd
})

export class trackEvent extends Listener {
    public async run(player: KazagumoPlayer) {
        await this.container.client.cache.hdel(`player:${player.guildId}`, "current");

        if (player.data.get(playerData.lastMessage)) {
            player.data.get(playerData.lastMessage).delete().catch(() => null);
        }
    }
}