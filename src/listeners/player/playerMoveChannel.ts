import { ApplyOptions } from "@sapphire/decorators";
import { Listener, ListenerOptions } from "@sapphire/framework";
import { VoiceState } from "discord.js";

@ApplyOptions<ListenerOptions>({
    name: "voiceStateUpdate"
})

export class rawEvent extends Listener {
    async run(oldState: VoiceState, newState: VoiceState) {
        if (oldState.member?.id == this.container.client.user?.id && oldState.channelId !== newState.channelId) {
            const player = await this.container.client.manager.players.get(oldState.guild.id);
            if (!player) return;

            player.setVoiceChannel(newState.channelId!);
        }
    }
}