import { Listener, ListenerOptions } from "@sapphire/framework";
import { Interaction } from "discord.js";
import { formatTitle } from "@lib/formatTitle";
import { toColonNotation } from "@lib/convertTime";
import { ApplyOptions } from "@sapphire/decorators";
import { commandType } from "@typings/commandType";
import { playlistCommand } from "@typings/playlistCommandType";
import createPlaylistButton from "@lib/playlistButtons";
import axios from "axios";
import { apiAuth, apiBaseUrl } from "@config/env";

@ApplyOptions<ListenerOptions>({
    event: "interactionCreate"
})

export class playlistListener extends Listener {
    public async run(interaction: Interaction) {
        if (!interaction.isButton() || !isJson(interaction.customId)) return;

        const { command, type, page, playlistName } = JSON.parse(interaction.customId) as { command: commandType, type: playlistCommand; page: number, playlistName: string }
        let currentPage = page

        if (command !== commandType.playlist) return;
        await interaction.deferUpdate();

        return axios.post(`${apiBaseUrl}/playlist/${interaction.user.id}`, {
            name: playlistName,
        }, {
            headers: {
                "Content-Type": "application/json",
                "Authorization": apiAuth as string
            }
        }).then(response => {
            const playlist = response.data.data

            if (!playlist.songs.length) {
                interaction.editReply({ content: `**Playlist name: **${playlist?.name}\`\`\`ansi\nNo songs saved here\`\`\`` });

                return;
            }

            const embs = generateQueueEmbed(playlist?.songs)

            switch (type) {
                case playlistCommand.next:
                    if (currentPage < embs.length - 1) {
                        currentPage++;
                    }
                    break;

                case playlistCommand.back:
                    if (currentPage > 0) {
                        --currentPage;
                    }
                    break;

                case playlistCommand.last:
                    currentPage = embs.length - 1
                    break;

                case playlistCommand.first:
                    currentPage = 0
                    break;
            }

            const row = createPlaylistButton(currentPage, playlistName)

            return interaction.editReply({ content: `**Playlist name: **${playlist?.name}\`\`\`ansi\n${embs[currentPage]}\`\`\``, components: [row] });
        }).catch(() => {
            return interaction.editReply({ content: `\`\`\`Playlist deleted.\`\`\``, components: [] })
        })
    }
}

type track = {
    playlistId: string | null;
    info: {
        author: string | null;
        identifier: string;
        isSeekable: boolean;
        isStream: boolean;
        length: number;
        sourceName: string;
        title: string;
        uri: string;
    }
}

function generateQueueEmbed(queue: track[]) {
    const emb = []
    let k = 10;
    for (let i = 0; i < queue.length; i += 10) {
        const current = queue.slice(i, k);
        let j = i;
        k += 10

        emb.push(current.map((track: track) => `\x1b[1;34m${++j}.\x1b[0m \x1b[1;35m${formatTitle(track.info.title)}\x1b[0m \x1b[1;37m-\x1b[0m \x1b[1;34m${track.info.isStream ? "LIVE" : toColonNotation(track.info.length!)}\x1b[0m`).join("\n"));
    }
    return emb;
}

function isJson(item: any) {
    let value = typeof item !== "string" ? JSON.stringify(item) : item;
    try {
        value = JSON.parse(value);
    } catch (e) {
        return false;
    }

    return typeof value === "object" && value !== null;
}