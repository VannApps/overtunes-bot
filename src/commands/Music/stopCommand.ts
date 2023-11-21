import { ApplyOptions } from "@sapphire/decorators";
import { Command, CommandOptions } from "@sapphire/framework";
import { ChatInputCommandInteraction, EmbedBuilder } from "discord.js";

@ApplyOptions<CommandOptions>({
    name: "stop",
    description: 'Stop current queue and remove all song from queue',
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

        player?.queue.clear();
        player?.skip();

        interaction.followUp({
            embeds: [new EmbedBuilder()
                .setDescription('Stopped the queue')
                .setColor(interaction.guild?.members.me?.displayHexColor!)
            ]
        })
    }
}