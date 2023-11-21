import { ApplyOptions } from "@sapphire/decorators";
import { Command, CommandOptions } from "@sapphire/framework";
import { ChatInputCommandInteraction, EmbedBuilder, userMention } from "discord.js";
import { toColonNotation } from "../../lib/convertTime";
import { progressBar } from "../../lib/progressBar";
import { formatTitle } from "../../lib/formatTitle";

@ApplyOptions<CommandOptions>({
    name: "nowplaying",
    description: "Show the current song",
    requiredClientPermissions: ["Connect", "Speak", "RequestToSpeak", "Speak"],
    preconditions: ["HavePlayer", "HaveQueue"],
})

export class MusicCommand extends Command {
    public override registerApplicationCommands(registry: Command.Registry) {
        registry.registerChatInputCommand({
            name: this.name,
            description: this.description
        });
    }

    public override async chatInputRun(interaction: ChatInputCommandInteraction<"cached">) {
        await interaction.deferReply()
        let player = this.container.client.manager.getPlayer(interaction.guild?.id!);

        const total = player?.queue?.current?.length ?? 0;
        const current = player?.position ?? 0;
        const slider = '🟠'
        const bar = '▬'
        const size = 20

        interaction.followUp({
            embeds: [new EmbedBuilder()
                .setTitle('Current song')
                .setColor(interaction.guild?.members.me?.displayHexColor!)
                .setDescription(`${formatTitle(player?.queue?.current?.title!)} [${userMention(player?.queue?.current?.requester as string)}]`)
                .setFooter({ text: `${toColonNotation(current)} ${progressBar(bar, current, total, slider, size)[0]} ${player?.queue?.current?.isStream ? 'LIVE' : toColonNotation(total ?? 1000)}` })
            ]
        })
    }
}