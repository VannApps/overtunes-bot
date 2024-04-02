import { ApplyOptions } from "@sapphire/decorators";
import { Command } from "@sapphire/framework";
import { Subcommand, SubcommandOptions } from "@sapphire/plugin-subcommands";
import { filterData } from "#config/filter";
import { ChatInputCommandInteraction, EmbedBuilder } from "discord.js";

@ApplyOptions<SubcommandOptions>({
    name: "filter",
    description: 'Apply filter to the player',
    requiredClientPermissions: ["Connect", "Speak", "RequestToSpeak", "Speak"],
    preconditions: ["SameVoice", "InVoice", "HavePlayer", "DJOnly", "PremCommand"],
})

export class FilterCommand extends Subcommand {
    public override registerApplicationCommands(registry: Command.Registry) {
        registry.registerChatInputCommand((builder) =>
            builder
                .setName(this.name)
                .setDescription(this.description)
                .addStringOption((opt) => (
                    opt
                        .setName("filter")
                        .setDescription("The filter to apply")
                        .setRequired(true)
                        .addChoices(...Object.keys(filterData).map((key) => (
                            {
                                name: key,
                                value: key
                            }
                        )))
                ))
        );
    }

    public override async chatInputRun(interaction: ChatInputCommandInteraction<"cached">) {
        await interaction.deferReply()
        let player = this.container.client.manager.getPlayer(interaction.guild?.id!);
        const mode = interaction.options.getString('filter') as keyof typeof filterData

        await player?.shoukaku.node.rest.updatePlayer({
            guildId: interaction.guildId as string,
            playerOptions: {
                filters: filterData[mode]
            }
        })

        interaction.followUp({
            embeds: [new EmbedBuilder()
                .setDescription(`Applied filter **${mode}**`)
                .setColor(interaction.guild?.members.me?.displayHexColor!)
            ]
        })
    }
}