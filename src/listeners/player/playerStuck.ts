import { ApplyOptions } from "@sapphire/decorators";
import { Listener, ListenerOptions, container } from "@sapphire/framework";
import { Events, KazagumoPlayer } from "kazagumo";
import { playerData } from "#typings/playerData";
import { TrackStuckEvent } from "shoukaku";
import { errorHook } from "#lib/errorWebhook";

@ApplyOptions<ListenerOptions>({
    emitter: container.client.manager,
    event: Events.PlayerStuck
})

export class trackEvent extends Listener {
    public async run(player: KazagumoPlayer, data: TrackStuckEvent) {
        errorHook(true, data)

        await this.container.client.cache.hdel(`player:${player.guildId}`, "current");

        if (player.data.get(playerData.lastMessage)) {
            player.data.get(playerData.lastMessage).delete().catch(() => null);
        }
    }
}