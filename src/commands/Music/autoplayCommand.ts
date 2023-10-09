import { ApplyOptions } from "@sapphire/decorators";
import { Command, CommandOptions } from "@sapphire/framework";
import { ChatInputCommandInteraction, EmbedBuilder } from "discord.js";
import { playerData } from "../../types/playerData";

@ApplyOptions<CommandOptions>({
    name: "autoplay",
    description: 'Toggle autoplay another song if current song is ended',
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
        let player = this.container.client.manager.getPlayer(interaction.guild?.id!);

        const autoplay = player?.data.get(playerData.autoPlay)
        if (!autoplay) {
            player?.data.set(playerData.autoPlay, true);
            player?.data.set(playerData.autoPlayRequester, interaction.user.id);
            player?.data.set(playerData.autoPlayIdentifier, player?.queue.current?.identifier)

            const identifier = player?.queue.current?.identifier;
            const search = `https://www.youtube.com/watch?v=${identifier}&list=RD${identifier}`;
            let res = await player?.search(search, {
                requester: interaction.user.id
            });

            player?.queue.add(res?.tracks[2]!);

            return interaction.reply({
                embeds: [new EmbedBuilder()
                    .setDescription('Autoplay is now **Enabled**')
                    .setColor(interaction.guild?.members.me?.displayHexColor!)
                ]
            })
        } else {
            player?.data.set(playerData.autoPlay, false);

            return interaction.reply({
                embeds: [new EmbedBuilder()
                    .setDescription('Autoplay is now **Disabled**')
                    .setColor(interaction.guild?.members.me?.displayHexColor!)
                ]
            })
        }
    }
}