import { ApplyOptions } from "@sapphire/decorators";
import { Listener, ListenerOptions, container } from "@sapphire/framework";
import { ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder, TextBasedChannel, userMention } from "discord.js";
import { Events, KazagumoPlayer, KazagumoTrack } from "kazagumo";
import { playerData } from "#typings/playerData";
import { formatTitle } from "#lib/formatTitle";
import promoteMessage from "#lib/promoteMessage";

@ApplyOptions<ListenerOptions>({
    emitter: container.client.manager,
    event: Events.PlayerStart
})

export class trackEvent extends Listener {
    public async run(player: KazagumoPlayer, track: KazagumoTrack) {
        const textChannel = this.container.client.channels.cache.get(player.textId!) as TextBasedChannel

        const sendMessage = (await this.container.client.guildSetting(player.guildId)).announceWhenPlay

        const embeds = []
        const components = []

        if (sendMessage) {
            const embed = new EmbedBuilder()
                .setTitle(`${track.isStream ? "[LIVE]" : ""} Now playing`)
                .setColor(this.container.client.guilds.cache.get(player.guildId)?.members.me?.displayHexColor!)
                .setDescription(`${formatTitle(track.title)} [${userMention(track.requester as string)}]`)
                .setTimestamp()

            if (new Date() < new Date(1731283199000)) {
                embed.setFooter({
                    text: "Overtunes is fully free to use from now on, all premium features is opened for everyone!"
                })
            }

            embeds.push(embed)
        }

        const promotion = await promoteMessage(this.container.client, player)

        if (promotion) {
            embeds.push(promotion.embed)
            components.push(promotion.component!)
        }

        const date = new Date()
        const day = date.getUTCDay()

        if (day === 5) {
            const weeklyReportModal = new ButtonBuilder()
                .setCustomId("weekly_report_modal_button")
                .setLabel("Give us a feedback here!")
                .setStyle(ButtonStyle.Primary)

            components.push(new ActionRowBuilder<ButtonBuilder>().addComponents(weeklyReportModal))
        }

        textChannel.send({
            embeds: embeds,
            components: components
        }).then(x => player.data.set(playerData.lastMessage, x)).catch(() => null);
    }
}