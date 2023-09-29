import { ApplyOptions } from "@sapphire/decorators";
import { Command, CommandOptions } from "@sapphire/framework";
import { ActionRowBuilder, ButtonBuilder, ButtonStyle, ChatInputCommandInteraction, Interaction } from "discord.js";
import { toColonNotation } from "../../lib/convertTime";
import { formatTitle } from "../../lib/formatTitle";
import { KazagumoPlayer, KazagumoTrack } from "kazagumo";
import { playerQueueButtonId } from "../../types/playerQueue";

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
        let player = this.container.client.manager.getPlayer(interaction.guild?.id!);

        let first = new ButtonBuilder()
            .setStyle(ButtonStyle.Primary)
            .setCustomId(playerQueueButtonId.first)
            .setLabel('First')

        let back = new ButtonBuilder()
            .setStyle(ButtonStyle.Primary)
            .setCustomId(playerQueueButtonId.back)
            .setLabel('Back')

        let next = new ButtonBuilder()
            .setStyle(ButtonStyle.Primary)
            .setCustomId(playerQueueButtonId.next)
            .setLabel('Next')

        let last = new ButtonBuilder()
            .setStyle(ButtonStyle.Primary)
            .setCustomId(playerQueueButtonId.last)
            .setLabel('Last')

        let row = new ActionRowBuilder<ButtonBuilder>()
            .addComponents(first)
            .addComponents(back)
            .addComponents(next)
            .addComponents(last)

        let currentPage = 0;
        let emb;
        if (player) emb = generateQueueEmbed(player?.queue)[currentPage];


        const message = await interaction.editReply({
            content: `${(player?.queue.current && player) ? `**Current Song:** ${generateMessageContent(player)}` : ""}\`\`\`js\n${player ? `${player?.queue.length ? `${emb}` : "This queue is empty"}` : "This queue is empty"}\`\`\``,
            components: [row]
        });

        const collector = message.createMessageComponentCollector();

        collector.on('collect', async (i: Interaction) => {
            if (i.isButton()) {
                await i.deferUpdate();
                var player = this.container.client.manager.getPlayer(interaction.guild?.id!);
                if (!player || !player.queue.current) {
                    interaction.editReply({ content: `\`\`\`js\nThis queue is empty\`\`\``, components: [row] });
                    return;
                }

                if (!player.queue.length) {
                    interaction.editReply({ content: `**Current Song: **${generateMessageContent(player)}\`\`\`js\nThis queue is empty\`\`\``, components: [row] });
                    return;
                }

                const embs = generateQueueEmbed(player.queue)

                switch (i.customId) {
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

                interaction.editReply({ content: `**Current Song: **${generateMessageContent(player)}\`\`\`js\n${embs[currentPage]}\`\`\``, components: [row] });
            }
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
        const info = current.map((track: KazagumoTrack) => `${++j}. ${formatTitle(track.title)} - ${track.isStream ? "LIVE" : toColonNotation(track.length!)}`).join("\n");
        emb.push(info);
    }
    return emb;
}

function generateMessageContent(player: KazagumoPlayer) {
    return `${formatTitle(player?.queue.current?.title!)} - ${player?.queue?.current?.isStream ? "LIVE" : toColonNotation(player?.queue.current?.length!)}`
}