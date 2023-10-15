import { ApplyOptions } from "@sapphire/decorators";
import { Subcommand, SubcommandOptions } from "@sapphire/plugin-subcommands";
import { EmbedBuilder } from "discord.js";
import { KazagumoTrack } from "kazagumo";

@ApplyOptions<SubcommandOptions>({
    name: "Load",
    subcommands: [
        { name: 'playlist', chatInputRun: 'chatInputPlaylist' },
    ],
    preconditions: ["HavePlayer", "SameVoice", "InVoice"]
})

export class PlaylistCommand extends Subcommand {
    public override registerApplicationCommands(registry: Subcommand.Registry) {
        registry.registerChatInputCommand((builder) =>
            builder
                .setName("load")
                .setDescription("Load command")
                .addSubcommand((command) =>
                    command
                        .setName("playlist")
                        .setDescription("Load saved playlist")
                        .addStringOption(option =>
                            option
                                .setName("name")
                                .setDescription("Playlist name")
                                .setMaxLength(15)
                                .setRequired(true)
                                .setMinLength(2)
                        )
                )
        );
    }

    public async chatInputPlaylist(interaction: Subcommand.ChatInputCommandInteraction<"cached">) {
        await interaction.deferReply();
        const name = interaction.options.getString('name')!;

        if (!/^([a-zA-Z0-9 _-]+)$/.test(name)) return interaction.followUp({
            embeds: [new EmbedBuilder()
                .setDescription('Playlist name must be number or letter')
                .setColor('Red')
            ]
        });

        const playlist = await this.container.client.database.playlist.findFirst({
            where: {
                name: name,
                user: {
                    userId: interaction.user.id
                }
            },
            include: {
                songs: true
            }
        })

        if (!playlist) return interaction.followUp({
            embeds: [new EmbedBuilder()
                .setDescription('Playlist not found')
                .setColor('Red')
            ]
        })

        const player = this.container.client.manager.getPlayer(interaction.guild?.id!);

        const queue = playlist.songs.map(song => (
            new KazagumoTrack({
                track: song.track as string,
                info: {
                    author: song.info.author as string,
                    identifier: song.info.identifier,
                    isSeekable: song.info.isSeekable,
                    isStream: song.info.isStream,
                    length: song.info.length,
                    sourceName: song.info.sourceName,
                    title: song.info.title,
                    uri: song.info.uri,
                },
                requester: interaction.user
            },
                interaction.user.id
            )))

        player?.queue.add(queue)
        if (!player?.playing && !player?.paused) player?.play(undefined, { noReplace: true });

        return interaction.followUp({
            embeds: [
                new EmbedBuilder()
                    .setDescription(`Added ${queue.length} tracks from **${playlist.name}**`)
                    .setColor(interaction.guild?.members.me?.displayHexColor!)
            ]
        })
    }
}