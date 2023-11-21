import { ApplyOptions } from "@sapphire/decorators";
import { Command, CommandOptions } from "@sapphire/framework";
import { ChatInputCommandInteraction, EmbedBuilder } from "discord.js";

@ApplyOptions<CommandOptions>({
    name: "reset",
    description: 'Reset the queue',
    requiredClientPermissions: ["Connect", "Speak", "RequestToSpeak", "Speak"],
    preconditions: ["SameVoice", "InVoice", "HavePlayer", "DJOnly"],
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

        player?.destroy()

        interaction.followUp({
            embeds: [new EmbedBuilder()
                .setDescription('Player resetted')
                .setColor(interaction.guild?.members.me?.displayHexColor!)
            ]
        })
    }
}