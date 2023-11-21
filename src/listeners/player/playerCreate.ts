import { ApplyOptions } from "@sapphire/decorators";
import { Listener, ListenerOptions, container } from "@sapphire/framework";
import { ChannelType } from "discord.js";
import { KazagumoPlayer } from "kazagumo";

@ApplyOptions<ListenerOptions>({
    emitter: container.client.manager,
    event: "playerCreate"
})

export class trackEvent extends Listener {
    public async run(player: KazagumoPlayer) {
        this.container.client.playerCache.set(player)

        if (this.container.client.channels.cache.get(player.voiceId!)?.type === ChannelType.GuildStageVoice) {
            this.container.client.guilds.cache.get(player.guildId)?.members.me?.voice.setSuppressed(false).catch(() => {
                this.container.client.guilds.cache.get(player.guildId)?.members.me?.voice.setRequestToSpeak(true)
            })
        }
    }
}