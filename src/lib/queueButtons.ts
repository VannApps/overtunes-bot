import { ActionRowBuilder, ButtonBuilder, ButtonStyle } from "discord.js"
import { playerQueueButtonId } from "#typings/playerQueue"
import { commandType } from "#typings/commandType"

export default function createQueueButton(page: number) {
    const first = new ButtonBuilder()
        .setStyle(ButtonStyle.Primary)
        .setCustomId(JSON.stringify({ command: commandType.queue, type: playerQueueButtonId.first, page: page }))
        .setLabel('First')

    const back = new ButtonBuilder()
        .setStyle(ButtonStyle.Primary)
        .setCustomId(JSON.stringify({ command: commandType.queue, type: playerQueueButtonId.back, page: page }))
        .setLabel('Back')

    const next = new ButtonBuilder()
        .setStyle(ButtonStyle.Primary)
        .setCustomId(JSON.stringify({ command: commandType.queue, type: playerQueueButtonId.next, page: page }))
        .setLabel('Next')

    const last = new ButtonBuilder()
        .setStyle(ButtonStyle.Primary)
        .setCustomId(JSON.stringify({ command: commandType.queue, type: playerQueueButtonId.last, page: page }))
        .setLabel('Last')

    const row = new ActionRowBuilder<ButtonBuilder>()
        .addComponents(first)
        .addComponents(back)
        .addComponents(next)
        .addComponents(last)

    return row
}