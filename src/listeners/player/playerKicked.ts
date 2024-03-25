import { ApplyOptions } from "@sapphire/decorators";
import { Listener, ListenerOptions } from "@sapphire/framework";
import { Events, VoiceState } from "discord.js";

@ApplyOptions<ListenerOptions>({
    name: Events.VoiceStateUpdate
})

export class rawEvent extends Listener {
    async run(oldState: VoiceState, newState: VoiceState) {
        if (oldState.member?.id == this.container.client.user?.id && !newState.channelId) {
            const player = this.container.client.manager.players.get(oldState.guild.id);
            if (!player) return;

            player.destroy().catch(() => { })
        }
    }
}