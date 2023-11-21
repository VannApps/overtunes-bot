import { ApplyOptions } from "@sapphire/decorators";
import { Command, CommandOptions } from "@sapphire/framework";
import { ChatInputCommandInteraction, EmbedBuilder } from "discord.js";

@ApplyOptions<CommandOptions>({
    name: "remove",
    description: 'Remove a song from the queue',
    requiredClientPermissions: ["Connect", "Speak", "RequestToSpeak", "Speak"],
    preconditions: ["SameVoice", "InVoice", "HavePlayer", "HaveQueue", "DJOnly"],
})

export class MusicCommand extends Command {
    public override registerApplicationCommands(registry: Command.Registry) {
        registry.registerChatInputCommand((builder) =>
            builder
                .setName(this.name)
                .setDescription(this.description)
                .addNumberOption((opt) => (
                    opt
                        .setName("number")
                        .setDescription("The song number in the queue to remove")
                        .setRequired(true)
                ))
        );
    }

    public override async chatInputRun(interaction: ChatInputCommandInteraction<"cached">) {
        await interaction.deferReply()
        const position = interaction.options.getNumber('number')!;
        let player = this.container.client.manager.getPlayer(interaction.guild?.id!);

        if (!position || isNaN(position) || position < 0) {
            return interaction.followUp({
                embeds: [new EmbedBuilder()
                    .setDescription('Please give a valid number')
                    .setColor('Red')]
            })
        }

        if (position > player?.queue?.size!) return interaction.followUp({
            embeds: [new EmbedBuilder()
                .setColor("Red")
                .setDescription(`No tracks at number ${position}, Total tracks in this guild: **${player?.queue?.size}**`)]
        });

        player?.queue.remove(position - 1)

        return interaction.followUp({
            embeds: [
                new EmbedBuilder()
                    .setDescription(`Removed track at position **${position}**`)
                    .setColor(interaction.guild?.members.me?.displayHexColor!)
            ]
        })
    }
}