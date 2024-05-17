import { ApplyOptions } from "@sapphire/decorators";
import { Listener, ListenerOptions, container } from "@sapphire/framework";
import { Events, KazagumoPlayer } from "kazagumo";
import { playerData } from "#typings/playerData";
import { TrackStuckEvent } from "shoukaku";
import { errorHook } from "#lib/errorWebhook";
import { EmbedBuilder, TextBasedChannel } from "discord.js";

@ApplyOptions<ListenerOptions>({
    emitter: container.client.manager,
    event: Events.PlayerStuck
})

export class trackEvent extends Listener {
    public async run(player: KazagumoPlayer, data: TrackStuckEvent) {
        const textChannel = this.container.client.channels.cache.get(player.textId!) as TextBasedChannel

        errorHook(true, data)

        await this.container.client.cache.hdel(`player:${player.guildId}`, "current");

        const embed = new EmbedBuilder()
            .setDescription("The player is stuck, skipping to the next track.")
            .setColor(this.container.client.guilds.cache.get(player.guildId)?.members.me?.displayHexColor!)

        textChannel.send({
            embeds: [embed]
        })

        if (player.data.get(playerData.lastMessage)) {
            player.data.get(playerData.lastMessage).delete().catch(() => null);
        }
    }
}