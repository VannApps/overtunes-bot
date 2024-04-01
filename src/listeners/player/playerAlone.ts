import { ApplyOptions } from "@sapphire/decorators";
import { Listener, ListenerOptions } from "@sapphire/framework";
import { EmbedBuilder, Events, VoiceState } from "discord.js";
import { TextBasedChannelTypes, VoiceBasedChannelTypes } from "@sapphire/discord.js-utilities";
import { playerData } from "#typings/playerData";

@ApplyOptions<ListenerOptions>({
    name: Events.VoiceStateUpdate
})

export class rawEvent extends Listener {
    async run(oldState: VoiceState, _newState: VoiceState) {
        const player = await this.container.client.manager.players.get(oldState.guild.id);
        if (!player) return;

        const voiceChannel = this.container.client.channels?.cache?.get(player.voiceId!) as VoiceBasedChannelTypes;

        const prem = await this.container.client.guildSetting(oldState.guild.id);
        if (prem.stayInChannel) return;

        if (oldState && oldState.channel && !voiceChannel?.members?.filter(m => !m.user.bot).size && player.voiceId === oldState.channelId) {
            if (player.data.get(playerData.playerTimeout)) clearTimeout(player.data.get(playerData.playerTimeout));

            const timeout = setTimeout(() => {
                if (oldState && oldState.channel && !voiceChannel.members.filter(m => !m.user.bot).size && player.voiceId === oldState.channelId) {
                    const channel = this.container.client.channels.cache.get(player.textId!) as TextBasedChannelTypes;
                    channel.send({
                        embeds: [new EmbedBuilder()
                            .setDescription('I left the voice channel because I was inactive for too long.If you are satisfied with our service, please vote for us by [clicking here](https://top.gg/bot/873101608467185684/vote/)')
                            .setColor(this.container.client.guilds.cache.get(player.guildId)?.members.me?.displayHexColor!)
                        ],
                    }).catch(() => null)

                    clearTimeout(player.data.get(playerData.playerTimeout));
                    player.destroy()
                } else {
                    if (player.data.get(playerData.playerTimeout)) clearTimeout(player.data.get(playerData.playerTimeout));
                }
            }, 60000 * 5)

            player.data.set(playerData.playerTimeout, timeout)
        }
    }
}