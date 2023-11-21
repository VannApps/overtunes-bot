import { ApplyOptions } from "@sapphire/decorators";
import { Command, CommandOptions } from "@sapphire/framework";
import { ChatInputCommandInteraction, EmbedBuilder } from "discord.js";

@ApplyOptions<CommandOptions>({
    name: "volume",
    description: 'Change player volume',
    requiredClientPermissions: ["Connect", "Speak", "RequestToSpeak", "Speak"],
    preconditions: ["SameVoice", "InVoice", "HavePlayer", "DJOnly"],
})

export class MusicCommand extends Command {
    public override registerApplicationCommands(registry: Command.Registry) {
        registry.registerChatInputCommand((builder) =>
            builder
                .setName(this.name)
                .setDescription(this.description)
                .addNumberOption((opt) => (
                    opt
                        .setName("volume")
                        .setDescription("Volume number")
                        .setRequired(true)
                        .setMaxValue(300)
                        .setMinValue(0)
                ))
        );
    }

    public override async chatInputRun(interaction: ChatInputCommandInteraction<"cached">) {
        await interaction.deferReply()
        const volume = interaction.options.getNumber('volume')!;
        let player = this.container.client.manager.getPlayer(interaction.guild?.id!);

        if (isNaN(volume)) return interaction.followUp({
            embeds: [new EmbedBuilder()
                .setDescription("Volume must be a **Number**")
                .setColor("Red")]
        })

        player?.setVolume(volume)

        return interaction.followUp({
            embeds: [new EmbedBuilder()
                .setDescription(`Volume set to: **${volume}%**`)
                .setColor(interaction.guild?.members.me?.displayHexColor!)]
        });
    }
}