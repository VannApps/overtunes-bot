import { ApplyOptions } from "@sapphire/decorators";
import { Listener, ListenerOptions, container } from "@sapphire/framework";
import { ChannelType } from "discord.js";
import { Events, KazagumoPlayer, KazagumoPlayerOptions } from "kazagumo";

@ApplyOptions<ListenerOptions>({
    emitter: container.client.manager,
    event: Events.PlayerCreate
})

export class trackEvent extends Listener {
    public async run(player: KazagumoPlayer) {
        if (this.container.client.channels.cache.get(player.voiceId!)?.type === ChannelType.GuildStageVoice) {
            this.container.client.guilds.cache.get(player.guildId)?.members.me?.voice.setSuppressed(false).catch(() => {
                this.container.client.guilds.cache.get(player.guildId)?.members.me?.voice.setRequestToSpeak(true)
            })
        }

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