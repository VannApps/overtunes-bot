import { ApplyOptions } from "@sapphire/decorators";
import { Command, CommandOptions } from "@sapphire/framework";
import { ChatInputCommandInteraction, EmbedBuilder } from "discord.js";
import { playerData } from "#typings/playerData";

@ApplyOptions<CommandOptions>({
    name: "autoplay",
    description: 'Toggle autoplay another song if current song is ended',
    requiredClientPermissions: ["Connect", "Speak", "RequestToSpeak", "Speak"],
    preconditions: ["SameVoice", "InVoice", "HavePlayer", "HaveQueue", "DJOnly", ["VoteRequired", "MinGoldTier"]],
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

        const autoplay = player?.data.get(playerData.autoPlay)
        if (!autoplay) {
            const identifier = player?.queue.current?.realUri?.match(/(?<=v=)[^&]+/)

            if (!identifier) return interaction.followUp({
                embeds: [new EmbedBuilder()
                    .setDescription(`Current track does not support autoplay`)
                    .setColor(interaction.guild?.members.me?.displayHexColor!)
                ],
            })

            player?.data.set(playerData.autoPlay, true);
            player?.data.set(playerData.autoPlayRequester, interaction.user.id);

            return interaction.followUp({
                embeds: [new EmbedBuilder()
                    .setDescription('Autoplay is now **Enabled**')
                    .setColor(interaction.guild?.members.me?.displayHexColor!)
                ]
            })
        } else {
            player?.data.set(playerData.autoPlay, false);

            return interaction.followUp({
                embeds: [new EmbedBuilder()
                    .setDescription('Autoplay is now **Disabled**')
                    .setColor(interaction.guild?.members.me?.displayHexColor!)
                ]
            })
        }
    }
}