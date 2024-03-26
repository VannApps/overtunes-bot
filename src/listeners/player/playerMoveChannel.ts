import { ApplyOptions } from "@sapphire/decorators";
import { Listener, ListenerOptions } from "@sapphire/framework";
import { Events, VoiceState } from "discord.js";
import { KazagumoPlayerOptions } from "kazagumo";

@ApplyOptions<ListenerOptions>({
    name: Events.VoiceStateUpdate
})

export class rawEvent extends Listener {
    async run(oldState: VoiceState, newState: VoiceState) {
        if (oldState.member?.id == this.container.client.user?.id && oldState.channelId !== newState.channelId) {
            const player = await this.container.client.manager.players.get(oldState.guild.id);
            if (!player) return;

            player.setVoiceChannel(newState.channelId!);

            await this.container.client.cache.hset(`player:${player.guildId}`,
                {
                    player: JSON.stringify({
                        deaf: false,
                        guildId: player.guildId,
                        voiceId: player.voiceId!,
                        textId: player.textId!,
                        volume: player.volume,
                    } satisfies KazagumoPlayerOptions)
                }
            )
        }
    }
}