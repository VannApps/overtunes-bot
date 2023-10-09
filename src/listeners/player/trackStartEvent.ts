import { ApplyOptions } from "@sapphire/decorators";
import { Listener, ListenerOptions, container } from "@sapphire/framework";
import { ChannelType, EmbedBuilder, TextBasedChannel, userMention } from "discord.js";
import { KazagumoPlayer, KazagumoTrack } from "kazagumo";
import { playerData } from "../../types/playerData";
import { formatTitle } from "../../lib/formatTitle";

@ApplyOptions<ListenerOptions>({
    emitter: container.client.manager,
    event: "playerStart"
})

export class trackEvent extends Listener {
    public async run(player: KazagumoPlayer, track: KazagumoTrack) {
        const textChannel = this.container.client.channels.cache.get(player.textId) as TextBasedChannel

        if (this.container.client.channels.cache.get(player.voiceId!)?.type === ChannelType.GuildStageVoice) {
            this.container.client.guilds.cache.get(player.guildId)?.members.me?.voice.setSuppressed(false).catch(() => {
                this.container.client.guilds.cache.get(player.guildId)?.members.me?.voice.setRequestToSpeak(true)
            })
        }

        const sendMessage = (await this.container.client.guildSetting(player.guildId)).announceWhenPlay

        if (!sendMessage) return;

        textChannel.send({
            embeds: [
                new EmbedBuilder()
                    .setTitle(`${track.isStream ? "[LIVE]" : ""} Now playing`)
                    .setColor(this.container.client.guilds.cache.get(player.guildId)?.members.me?.displayHexColor!)
                    .setDescription(`${formatTitle(track.title)} [${userMention(track.requester as string)}]`)
                    .setTimestamp()
            ]
        }).then(x => player.data.set(playerData.lastMessage, x));
    }
}