import { ApplyOptions } from "@sapphire/decorators";
import { Command, CommandOptions } from "@sapphire/framework";
import { ChatInputCommandInteraction, EmbedBuilder } from "discord.js";

@ApplyOptions<CommandOptions>({
    name: "back",
    description: 'Back to previous song',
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
        const player = this.container.client.manager.getPlayer(interaction.guild?.id!);

        if (player?.queue.previous == null) return interaction.followUp({
            embeds: [new EmbedBuilder()
                .setDescription('I do not found **Previous tracks**')
                .setColor('Red')
            ]
        })

        if (player.queue.current) {
            player.queue.add(player.queue.previous);
            player.skip();
        } else {
            player.queue.add(player.queue.previous)
            player.play(undefined, { noReplace: true });
        }

        return interaction.followUp({
            embeds: [
                new EmbedBuilder()
                    .setDescription('Back to previous track')
                    .setColor(interaction.guild?.members.me?.displayHexColor!)
            ]
        })
    }
}