import { ApplyOptions } from "@sapphire/decorators";
import { Command, CommandOptions } from "@sapphire/framework";
import { ChatInputCommandInteraction, EmbedBuilder } from "discord.js";

@ApplyOptions<CommandOptions>({
    name: "list",
    description: "Show all saved playlist",
})

export class MusicCommand extends Command {
    public override registerApplicationCommands(registry: Command.Registry) {
        registry.registerChatInputCommand((builder) =>
            builder
                .setName("playlist")
                .setDescription("Playlist command")
                .addSubcommand((opt) => (
                    opt
                        .setName(this.name)
                        .setDescription(this.description)
                ))
        );
    }

    public override async chatInputRun(interaction: ChatInputCommandInteraction<"cached">) {
        await interaction.deferReply();

        let data = await this.container.client.database.user.findUnique({
            where: {
                userId: interaction.user.id
            },
            select: {
                playlists: true
            }
        })

        if (!data || !data.playlists.length) {
            interaction.followUp({
                embeds: [new EmbedBuilder()
                    .setDescription('You dont have any saved playlist')
                    .setColor('Red')
                ]
            })
        }

        interaction.followUp({
            embeds: [
                new EmbedBuilder()
                    .setTitle(`${interaction.user.displayName}'s Playlist`)
                    .setThumbnail(interaction.user.displayAvatarURL())
                    .setColor(interaction.guild?.members.me?.displayHexColor!)
                    .setDescription(`\`\`\`ansi\n${data?.playlists.map((p, i) => `\x1b[1;34m${i + 1}.\x1b[0m  \x1b[1;37m${p.name}\x1b[0m`).join("\n")}\`\`\``)
            ]
        })
    }
}