import { ApplyOptions } from "@sapphire/decorators";
import { Command, CommandOptions } from "@sapphire/framework";
import { ChatInputCommandInteraction, EmbedBuilder } from "discord.js";

@ApplyOptions<CommandOptions>({
    name: "loop",
    description: 'Loop current song or queue',
    requiredClientPermissions: ["Connect", "Speak", "RequestToSpeak", "Speak"],
    preconditions: ["SameVoice", "InVoice", "HavePlayer", "HaveQueue", "DJOnly"],
})

export class MusicCommand extends Command {
    public override registerApplicationCommands(registry: Command.Registry) {
        registry.registerChatInputCommand((builder) =>
            builder
                .setName(this.name)
                .setDescription(this.description)
                .addStringOption((opt) => (
                    opt
                        .setName("mode")
                        .setDescription("Loop mode")
                        .setRequired(false)
                        .setChoices(
                            {
                                name: "Off",
                                value: "none"
                            },
                            {
                                name: 'Song',
                                value: 'track'
                            },
                            {
                                name: 'Queue',
                                value: 'queue',
                            }
                        )
                ))
        );
    }

    public override async chatInputRun(interaction: ChatInputCommandInteraction<"cached">) {
        await interaction.deferReply()
        let player = this.container.client.manager.getPlayer(interaction.guild?.id!);
        const mode = interaction.options.getString('mode') as "queue" || "track" || "none"

        player?.setLoop(mode)

        interaction.followUp({
            embeds: [new EmbedBuilder()
                .setDescription(`Looping current ${player?.loop}`)
                .setColor(interaction.guild?.members.me?.displayHexColor!)
            ]
        })
    }
}