import { ApplyOptions } from "@sapphire/decorators";
import { Command, CommandOptions } from "@sapphire/framework";
import { ChatInputCommandInteraction, EmbedBuilder } from "discord.js";
// @ts-expect-error
import { toColonNotation } from "colon-notation";
// @ts-expect-error
import { progress } from "oxy-progress-bar1";

@ApplyOptions<CommandOptions>({
    name: "nowplaying",
    description: "Show the current song",
    requiredClientPermissions: ["Connect", "Speak", "RequestToSpeak", "Speak"],
    preconditions: ["SameVoice", "InVoice", "HavePlayer", "HaveQueue"],
})

export class MusicCommand extends Command {
    public override registerApplicationCommands(registry: Command.Registry) {
        registry.registerChatInputCommand({
            name: this.name,
            description: this.description
        });
    }

    public override async chatInputRun(interaction: ChatInputCommandInteraction<"cached">) {
        let player = this.container.client.manager.getPlayer(interaction.guild?.id!);

        const total = player?.queue?.current?.length || 0;
        const current = player?.position || 0;
        const slider = '🟠'
        const bar = '▬'
        const size = 20

        interaction.reply({
            embeds: [new EmbedBuilder()
                .setTitle('Current song')
                .setColor(interaction.guild?.members.me?.displayHexColor!)
                .setDescription(`${player?.queue?.current?.title} [<@${player?.queue?.current?.requester}>]`)
                .setFooter({ text: `${toColonNotation(current)} ${progress(bar, current, total, slider, size)[0]} ${player?.queue?.current?.isStream ? 'LIVE' : toColonNotation(total ?? 1000)}` })
            ]
        })
    }
}