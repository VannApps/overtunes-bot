import { ApplyOptions } from "@sapphire/decorators";
import { Listener, ListenerOptions, container } from "@sapphire/framework";
import { ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder, TextBasedChannel, userMention } from "discord.js";
import { Events, KazagumoPlayer, KazagumoTrack } from "kazagumo";
import { playerData } from "#typings/playerData";
import { formatTitle } from "#lib/formatTitle";
import { inviteComponent } from "#lib/inviteBotComponent";

@ApplyOptions<ListenerOptions>({
    emitter: container.client.manager,
    event: Events.PlayerStart
})

export class trackEvent extends Listener {
    public async run(player: KazagumoPlayer, track: KazagumoTrack) {
        const textChannel = this.container.client.channels.cache.get(player.textId!) as TextBasedChannel

        const sendMessage = (await this.container.client.guildSetting(player.guildId)).announceWhenPlay

        // if (track.sourceName === "spotify") {
        //     fetch("https://grovies-api.sam-worlds.my.id/contribute", {
        //         method: "POST",
        //         headers: {
        //             Authorization: "Bearer b1c6d2df76a70b788d260089d8ac5e97",
        //             "content-type": "application/json"
        //         },
        //         body: JSON.stringify({
        //             trackId: track.identifier,
        //             source: track.sourceName
        //         })
        //     }).catch(() => undefined);
        // }

        // if (!sendMessage) return;


        const chance = Math.random() > 0.8
        const inviteMessage = await this.container.client.cache.get(`inviteMessage:${player.guildId}`)

        const embeds = []
        const components = []

        if (sendMessage) {
            const embed = new EmbedBuilder()
                .setTitle(`${track.isStream ? "[LIVE]" : ""} Now playing`)
                .setColor(this.container.client.guilds.cache.get(player.guildId)?.members.me?.displayHexColor!)
                .setDescription(`${formatTitle(track.title)} [${userMention(track.requester as string)}]`)
                .setTimestamp()

            embeds.push(embed)
        }

        if (chance && !inviteMessage) {
            const embedInvite = new EmbedBuilder()
                .setColor(this.container.client.guilds.cache.get(player.guildId)?.members.me?.displayHexColor!)
                .setAuthor({ iconURL: this.container.client.user?.displayAvatarURL(), name: "Great news!" })
                .setDescription("Overtunes has just released 2 free bots to use!, **now you can have 3 Overtunes Bots on your server**, quickly invite them now, and listen to unlimited music!\n\n**You can invite them with just 3 clicks**, using the button below, the chance of this message being sent is only 20%, you are lucky!")

            embeds.push(embedInvite)
            components.push(inviteComponent)
            this.container.client.cache.setex(`inviteMessage:${player.guildId}`, 60 * 30, "true")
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