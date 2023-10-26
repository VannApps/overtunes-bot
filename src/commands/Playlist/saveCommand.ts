import { ApplyOptions } from "@sapphire/decorators";
import { Subcommand, SubcommandOptions } from "@sapphire/plugin-subcommands";
import { EmbedBuilder } from "discord.js";

@ApplyOptions<SubcommandOptions>({
    name: "save",
    subcommands: [
        { name: 'current', chatInputRun: 'chatInputCurrent' },
        { name: 'queue', preconditions: ["PremCommand"], chatInputRun: 'chatInputQueue' },
    ],
    preconditions: ["HavePlayer", "HaveQueue", "SameVoice", "InVoice"],
})

export class PlaylistCommand extends Subcommand {
    public override registerApplicationCommands(registry: Subcommand.Registry) {
        registry.registerChatInputCommand((builder) =>
            builder
                .setName("save")
                .setDescription("Save command")
                .addSubcommand((command) =>
                    command
                        .setName("current")
                        .setDescription("Save current playing song to playlist")
                        .addStringOption(option =>
                            option
                                .setName("name")
                                .setDescription("Playlist name")
                                .setMaxLength(15)
                                .setRequired(true)
                                .setMinLength(2)
                        )
                )
                .addSubcommand((command) =>
                    command
                        .setName("queue")
                        .setDescription("Save current queue to playlist")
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

    public async chatInputCurrent(interaction: Subcommand.ChatInputCommandInteraction<"cached">) {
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
            }
        })

        if (!playlist) return interaction.followUp({
            embeds: [new EmbedBuilder()
                .setDescription('Playlist not found')
                .setColor('Red')
            ]
        })

        const player = this.container.client.manager.getPlayer(interaction.guild?.id!);

        if (player?.queue.current?.isStream || !player?.queue.current?.isSeekable) return interaction.followUp({
            embeds: [new EmbedBuilder()
                .setDescription('Cannot save stream or non seek able song to playlist')
                .setColor('Red')
            ]
        })

        const currentSong = this.container.client.convertKazagumoTrackToTrack(player?.queue.current!)

        return this.container.client.database.song.create({
            data: {
                playlistId: playlist.id,
                info: {
                    author: currentSong.info.author,
                    identifier: currentSong.info.identifier,
                    isSeekable: currentSong.info.isSeekable,
                    isStream: currentSong.info.isStream,
                    length: currentSong.info.length,
                    sourceName: currentSong.info.sourceName,
                    title: currentSong.info.title,
                    uri: currentSong.info.uri,
                }
            }
        }).then(() => {
            return interaction.followUp({
                embeds: [
                    new EmbedBuilder()
                        .setDescription(`Added ${currentSong.info.title} to **${playlist.name}**`)
                        .setColor(interaction.guild?.members.me?.displayHexColor!)
                ]
            })
        })
    }

    public async chatInputQueue(interaction: Subcommand.ChatInputCommandInteraction<"cached">) {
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
            }
        })

        if (!playlist) return interaction.followUp({
            embeds: [new EmbedBuilder()
                .setDescription('Playlist not found')
                .setColor('Red')
            ]
        })

        const player = this.container.client.manager.getPlayer(interaction.guild?.id!);
        const currentQueue = player?.queue.filter(song => song.isSeekable && !song.isStream).map(song => (this.container.client.convertKazagumoTrackToTrack(song)))!

        return this.container.client.database.song.createMany({
            data: currentQueue.map(val => ({
                playlistId: playlist.id,
                info: {
                    author: val.info.author,
                    identifier: val.info.identifier,
                    isSeekable: val.info.isSeekable,
                    isStream: val.info.isStream,
                    length: val.info.length,
                    sourceName: val.info.sourceName,
                    title: val.info.title,
                    uri: val.info.uri,
                }
            }))
        }).then(() => {
            return interaction.followUp({
                embeds: [
                    new EmbedBuilder()
                        .setDescription(`Added ${currentQueue.length} songs to **${playlist.name}**`)
                        .setColor(interaction.guild?.members.me?.displayHexColor!)
                ]
            })
        })
    }
}