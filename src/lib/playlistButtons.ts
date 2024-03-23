import { ActionRowBuilder, ButtonBuilder, ButtonStyle } from "discord.js"
import { commandType } from "@typings/commandType"
import { playlistCommand } from "@typings/playlistCommandType"

export default function createPlaylistButton(page: number, playlistName: string) {
    const first = new ButtonBuilder()
        .setStyle(ButtonStyle.Primary)
        .setCustomId(JSON.stringify({ command: commandType.playlist, type: playlistCommand.first, page: page, playlistName: playlistName }))
        .setLabel('First')

    const back = new ButtonBuilder()
        .setStyle(ButtonStyle.Primary)
        .setCustomId(JSON.stringify({ command: commandType.playlist, type: playlistCommand.back, page: page, playlistName: playlistName }))
        .setLabel('Back')

    const next = new ButtonBuilder()
        .setStyle(ButtonStyle.Primary)
        .setCustomId(JSON.stringify({ command: commandType.playlist, type: playlistCommand.next, page: page, playlistName: playlistName }))
        .setLabel('Next')

    const last = new ButtonBuilder()
        .setStyle(ButtonStyle.Primary)
        .setCustomId(JSON.stringify({ command: commandType.playlist, type: playlistCommand.last, page: page, playlistName: playlistName }))
        .setLabel('Last')

    const row = new ActionRowBuilder<ButtonBuilder>()
        .addComponents(first)
        .addComponents(back)
        .addComponents(next)
        .addComponents(last)

    return row
}