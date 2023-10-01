import { ApplyOptions } from "@sapphire/decorators";
import { Command, CommandOptions } from "@sapphire/framework";
import { ChatInputCommandInteraction } from "discord.js";
import { toColonNotation } from "../../lib/convertTime";
import { formatTitle } from "../../lib/formatTitle";
import { KazagumoPlayer, KazagumoTrack } from "kazagumo";
import createQueueButton from "../../lib/queueButtons";

@ApplyOptions<CommandOptions>({
    name: "queue",
    description: 'Show current queue',
})

export class MusicCommand extends Command {
    public override registerApplicationCommands(registry: Command.Registry) {
        registry.registerChatInputCommand({
            name: this.name,
            description: this.description
        });
    };

    public override async chatInputRun(interaction: ChatInputCommandInteraction<"cached">) {
        await interaction.deferReply();
        const player = this.container.client.manager.getPlayer(interaction.guild?.id!);
        let currentPage = 0

        const row = createQueueButton(currentPage)

        let emb;

        if (player) emb = generateQueueEmbed(player?.queue)[currentPage];

        return interaction.editReply({
            content: `${(player?.queue.current && player) ? `**Current Song:** ${generateMessageContent(player)}` : ""}\`\`\`ansi\n${player ? `${player?.queue.length ? `${emb}` : "\x1b[1;31mThis queue is empty\x1b[0m"}` : "\x1b[1;31mThis queue is empty\x1b[0m"}\`\`\``,
            components: [row]
        })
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