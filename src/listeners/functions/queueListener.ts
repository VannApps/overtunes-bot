import { Listener, ListenerOptions } from "@sapphire/framework";
import { Interaction } from "discord.js";
import { KazagumoPlayer, KazagumoTrack } from "kazagumo";
import { formatTitle } from "../../lib/formatTitle";
import { playerQueueButtonId } from "../../types/playerQueue";
import { toColonNotation } from "../../lib/convertTime";
import { ApplyOptions } from "@sapphire/decorators";
import createQueueButton from "../../lib/queueButtons";
import { commandType } from "../../types/commandType";

@ApplyOptions<ListenerOptions>({
    event: "interactionCreate"
})

export class queueListener extends Listener {
    public async run(interaction: Interaction) {
        if (interaction.isButton() && isJson(interaction.customId)) {
            const { command, type, page } = JSON.parse(interaction.customId) as { command: commandType, type: playerQueueButtonId; page: number }
            let currentPage = page

            if (command !== commandType.queue) return;
            await interaction.deferUpdate();

            const player = this.container.client.manager.getPlayer(interaction.guild?.id!);
            if (!player || !player.queue.current) {
                interaction.editReply({ content: `\`\`\`ansi\n\x1b[1;31mThis queue is empty\x1b[0m\`\`\`` });
                return;
            }

            if (!player.queue.length) {
                interaction.editReply({ content: `**Current Song: **${generateMessageContent(player)}\`\`\`ansi\n\x1b[1;31mThis queue is empty\x1b[0m\`\`\`` });
                return;
            }

            const embs = generateQueueEmbed(player.queue)

            switch (type) {
                case playerQueueButtonId.next:
                    if (currentPage < embs.length - 1) {
                        currentPage++;
                    }

                    break;

                case playerQueueButtonId.back:
                    if (currentPage > 0) {
                        --currentPage;
                    }

                    break;

                case playerQueueButtonId.last:
                    currentPage = embs.length - 1
                    break;

                case playerQueueButtonId.first:
                    currentPage = 0
                    break;
            }

            const row = createQueueButton(currentPage)

            interaction.editReply({ content: `**Current Song: **${generateMessageContent(player)}\`\`\`ansi\n${embs[currentPage]}\`\`\``, components: [row] });
        }
    }
}

function generateQueueEmbed(queue: KazagumoTrack[]) {
    const emb = []
    let k = 10;
    for (let i = 0; i < queue.length; i += 10) {
        const current = queue.slice(i, k);
        let j = i;
        k += 10

        emb.push(current.map((track: KazagumoTrack) => `\x1b[1;34m${++j}.\x1b[0m \x1b[1;35m${formatTitle(track.title)}\x1b[0m \x1b[1;37m-\x1b[0m \x1b[1;34m${track.isStream ? "LIVE" : toColonNotation(track.length!)}\x1b[0m`).join("\n"));
    }
    return emb;
}

function generateMessageContent(player: KazagumoPlayer) {
    return `${formatTitle(player?.queue.current?.title!)} - ${player?.queue?.current?.isStream ? "LIVE" : toColonNotation(player?.queue.current?.length!)}`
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