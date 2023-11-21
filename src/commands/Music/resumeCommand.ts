import { ApplyOptions } from "@sapphire/decorators";
import { Command, CommandOptions } from "@sapphire/framework";
import { ChatInputCommandInteraction, EmbedBuilder } from "discord.js";

@ApplyOptions<CommandOptions>({
    name: "resume",
    description: 'Resume current queue',
    requiredClientPermissions: ["Connect", "Speak", "RequestToSpeak", "Speak"],
    preconditions: ["SameVoice", "InVoice", "HavePlayer", "HaveQueue", "DJOnly"],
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

        if (!player?.paused) return interaction.followUp({
            embeds: [new EmbedBuilder()
                .setColor("Red")
                .setDescription(`The player is not paused`)
            ]
        });

        player?.pause(false)

        return interaction.followUp({
            embeds: [new EmbedBuilder()
                .setDescription(`Resumed the player`)
                .setColor(interaction.guild?.members.me?.displayHexColor!)
            ]
        })
    }
}