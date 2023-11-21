import { ApplyOptions } from "@sapphire/decorators";
import { Command, CommandOptions } from "@sapphire/framework";
import { ChatInputCommandInteraction, EmbedBuilder } from "discord.js";
import { toColonNotation, toMilliseconds } from "../../lib/convertTime";

@ApplyOptions<CommandOptions>({
    name: "seek",
    description: "Seek to a specific time in the current song",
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
                        .setName("time")
                        .setDescription("The time to seek to")
                        .setRequired(true)
                ))
        );
    }

    public override async chatInputRun(interaction: ChatInputCommandInteraction<"cached">) {
        await interaction.deferReply()
        let player = this.container.client.manager.getPlayer(interaction.guild?.id!);

        const time = toMilliseconds(interaction.options.getString('time')!);
        const position = player?.position;
        const duration = player?.queue.current?.length;

        if (time <= duration!) {
            if (time > position!) {
                player?.seek(time);
                return interaction.followUp({
                    embeds: [
                        new EmbedBuilder()
                            .setDescription('Seeked to ' + toColonNotation(time))
                            .setColor(interaction.guild?.members.me?.displayHexColor!)
                    ]
                })
            } else {
                player?.seek(time);
                return interaction.followUp({
                    embeds: [
                        new EmbedBuilder()
                            .setDescription('Seeked to ' + toColonNotation(time))
                            .setColor(interaction.guild?.members.me?.displayHexColor!)
                    ]
                })
            }
        } else {
            return interaction.followUp({
                embeds: [new EmbedBuilder()
                    .setColor("Red")
                    .setDescription(`Invalid track duration, current queue duration is **${toColonNotation(player?.queue.current?.length ?? 0)}**`)]
            });
        }
    }
}