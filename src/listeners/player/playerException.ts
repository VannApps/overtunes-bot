import { ApplyOptions } from "@sapphire/decorators";
import { Listener, ListenerOptions, container } from "@sapphire/framework";
import { Events, KazagumoPlayer } from "kazagumo";
import { playerData } from "#typings/playerData";
import { TrackExceptionEvent } from "shoukaku";
import { errorHook } from "#lib/errorWebhook";

@ApplyOptions<ListenerOptions>({
    emitter: container.client.manager,
    event: Events.PlayerException
})

export class trackEvent extends Listener {
    public async run(player: KazagumoPlayer, data: TrackExceptionEvent) {
        errorHook(true, data.exception)

        await this.container.client.cache.hdel(`player:${player.guildId}`, "current");

        if (player.data.get(playerData.lastMessage)) {
            player.data.get(playerData.lastMessage).delete().catch(() => null);
        }
    }
}