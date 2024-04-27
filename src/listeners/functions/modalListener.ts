import { Listener, ListenerOptions } from "@sapphire/framework";
import { ActionRowBuilder, EmbedBuilder, Interaction, ModalBuilder, TextInputBuilder, TextInputStyle, WebhookClient } from "discord.js";
import { ApplyOptions } from "@sapphire/decorators";
import { inviteComponent } from "#lib/inviteBotComponent";

@ApplyOptions<ListenerOptions>({
    event: "interactionCreate"
})

export class modalListener extends Listener {
    public async run(interaction: Interaction) {
        if (interaction.isButton() && interaction.customId === "weekly_report_modal_button") {
            const userAlreadySent = await this.container.client.cache.get(`feedbackUser:${interaction.user.id}`)

            if (userAlreadySent) {
                return interaction.reply({
                    content: `${interaction.user} You have already sent feedback, please wait for another week to send feedback again.`,
                    ephemeral: true,
                }).catch(() => undefined)
            }

            const modal = new ModalBuilder()
                .setCustomId("weekly_report_modal")
                .setTitle("Feedback Form")

            const suggestion = new TextInputBuilder()
                .setLabel("Suggestion")
                .setCustomId("suggestion")
                .setPlaceholder("Write your suggestion here")
                .setStyle(TextInputStyle.Paragraph)

            const problem = new TextInputBuilder()
                .setLabel("Problem")
                .setCustomId("problem")
                .setPlaceholder("Write your problem here")
                .setStyle(TextInputStyle.Paragraph)

            const canDm = new TextInputBuilder()
                .setLabel("Can I DM you for the feedback?")
                .setCustomId("can_dm")
                .setPlaceholder("Yes or No")
                .setStyle(TextInputStyle.Short)
                .setValue("Yes")

            const firstActionRow = new ActionRowBuilder<TextInputBuilder>().addComponents(suggestion);
            const secondActionRow = new ActionRowBuilder<TextInputBuilder>().addComponents(problem);
            const thirdRow = new ActionRowBuilder<TextInputBuilder>().addComponents(canDm)

            modal.addComponents(firstActionRow, secondActionRow, thirdRow)

            return interaction.showModal(modal)
        }

        if (interaction.isModalSubmit() && interaction.customId === "weekly_report_modal") {
            await interaction.deferUpdate()

            const date = new Date()
            const day = date.getUTCDay()

            if (day !== 5) {
                return interaction.followUp({
                    content: `${interaction.user} You can only send feedback on Friday.`,
                    ephemeral: true
                }).catch(() => undefined)
            }

            const canDm = interaction.fields.getField("can_dm")?.value.toLowerCase() === "yes" ? true : false

            const embed = new EmbedBuilder()
                .setTitle("Overtunes Suggestions and Problems Report")
                .setColor(interaction.guild?.members.me?.displayHexColor!)
                .setTimestamp()
                .setDescription("Thank you for your feedback! We will review it as soon as possible.")
                .setFooter({
                    text: canDm ?
                        "Since you allow us to DM you, we will contact you if we need more information." :
                        "Since you don't allow us to DM you, we will not contact you."
                })

            if (canDm) {
                interaction.user.send({
                    embeds: [embed],
                    components: [inviteComponent]
                }).catch(() => undefined)
            }

            const feedbackWebhook = new WebhookClient({
                url: "https://canary.discord.com/api/webhooks/1230808120549183499/nzh-kTi0aAxlhXw_z5Z7xqYU3f1z1cQfTG9DEvZP8vwg_S9iOEyChSrWbZsT-BHiRy-_"
            })

            const suggestion = interaction.fields.getField("suggestion")?.value
            const problem = interaction.fields.getField("problem")?.value
            const randomColor = Math.floor(Math.random() * 16777215)

            const suggestionEmbed = new EmbedBuilder()
                .setTitle("Suggestion")
                .setDescription(suggestion)
                .setColor(randomColor)

            const problemEmbed = new EmbedBuilder()
                .setTitle("Problem")
                .setDescription(problem)
                .setColor(randomColor)
                .setFooter({
                    text: `Feedback from ${interaction.user.globalName} (${interaction.user.id}): Can DM: ${canDm}`
                })

            feedbackWebhook.send({
                embeds: [suggestionEmbed, problemEmbed],
                avatarURL: interaction.user.displayAvatarURL(),
                username: interaction.user.username
            })

            this.container.client.cache.setex(`feedbackUser:${interaction.user.id}`, 60 * 60 * 24, "true")

            interaction.followUp({
                content: `${interaction.user} Your feedback has been sent!`,
                ephemeral: true
            }).catch(() => undefined)
        }
    }
}