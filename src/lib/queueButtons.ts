import { ActionRowBuilder, ButtonBuilder, ButtonStyle } from "discord.js"
import { playerQueueButtonId } from "../types/playerQueue"

export default function createQueueButton(page: number) {
    const first = new ButtonBuilder()
        .setStyle(ButtonStyle.Primary)
        .setCustomId(JSON.stringify({ type: playerQueueButtonId.first, page: page }))
        .setLabel('First')

    const back = new ButtonBuilder()
        .setStyle(ButtonStyle.Primary)
        .setCustomId(JSON.stringify({ type: playerQueueButtonId.back, page: page }))
        .setLabel('Back')

    const next = new ButtonBuilder()
        .setStyle(ButtonStyle.Primary)
        .setCustomId(JSON.stringify({ type: playerQueueButtonId.next, page: page }))
        .setLabel('Next')

    const last = new ButtonBuilder()
        .setStyle(ButtonStyle.Primary)
        .setCustomId(JSON.stringify({ type: playerQueueButtonId.last, page: page }))
        .setLabel('Last')

    const row = new ActionRowBuilder<ButtonBuilder>()
        .addComponents(first)
        .addComponents(back)
        .addComponents(next)
        .addComponents(last)

    return row
}