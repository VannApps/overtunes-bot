import { ApplyOptions } from "@sapphire/decorators";
import { Subcommand, SubcommandOptions } from "@sapphire/plugin-subcommands";
import { EmbedBuilder } from "discord.js";
import createPlaylistButton from "../../lib/playlistButtons";
import { formatTitle } from "../../lib/formatTitle";
import { toColonNotation } from "../../lib/convertTime";

@ApplyOptions<SubcommandOptions>({
    name: "playlist",
    subcommands: [
        { name: 'list', chatInputRun: 'chatInputList' },
        { name: 'create', chatInputRun: 'chatInputCreate', preconditions: ["PremCommand"] },
        { name: 'delete', chatInputRun: 'chatInputDelete' },
        { name: 'rename', chatInputRun: 'chatInputRename' },
        { name: 'view', chatInputRun: 'chatInputView' },
    ]
})

export class PlaylistCommand extends Subcommand {
    public override registerApplicationCommands(registry: Subcommand.Registry) {
        registry.registerChatInputCommand((builder) =>
            builder
                .setName("playlist")
                .setDescription("Playlist command")
                .addSubcommand((command) =>
                    command
                        .setName("list")
                        .setDescription("Show all saved playlist")
                )
                .addSubcommand((command) =>
                    command
                        .setName("create")
                        .setDescription("Create a new playlist")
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
                        .setName("delete")
                        .setDescription("Delete a playlist")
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
                        .setName("rename")
                        .setDescription("Rename a playlist")
                        .addStringOption(option =>
                            option
                                .setName("name")
                                .setDescription("Playlist name")
                                .setMaxLength(15)
                                .setRequired(true)
                                .setMinLength(2)
                        )
                        .addStringOption(option =>
                            option
                                .setName("new_name")
                                .setDescription("New playlist name")
                                .setMaxLength(15)
                                .setRequired(true)
                                .setMinLength(2)
                        )
                )
                .addSubcommand((command) =>
                    command
                        .setName("view")
                        .setDescription("View songs in a playlist")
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

    public async chatInputList(interaction: Subcommand.ChatInputCommandInteraction<"cached">) {
        await interaction.deferReply();

        let data = await this.container.client.database.user.findUnique({
            where: {
                userId: interaction.user.id
            },
            select: {
                playlists: true
            }
        })

        if (!data || !data.playlists.length) return interaction.followUp({
            embeds: [new EmbedBuilder()
                .setDescription('You dont have any saved playlist')
                .setColor('Red')
            ]
        })

        return interaction.followUp({
            embeds: [
                new EmbedBuilder()
                    .setTitle(`${interaction.user.displayName}'s Playlist`)
                    .setThumbnail(interaction.user.displayAvatarURL())
                    .setColor(interaction.guild?.members.me?.displayHexColor!)
                    .setDescription(`\`\`\`ansi\n${data?.playlists.map((p, i) => `\x1b[1;34m${i + 1}.\x1b[0m  \x1b[1;37m${p.name}\x1b[0m`).join("\n")}\`\`\``)
            ]
        })
    }

    public async chatInputCreate(interaction: Subcommand.ChatInputCommandInteraction<"cached">) {
        await interaction.deferReply();
        const name = interaction.options.getString('name')!;

        if (!/^([a-zA-Z0-9 _-]+)$/.test(name)) return interaction.followUp({
            embeds: [new EmbedBuilder()
                .setDescription('Playlist name must be number or letter')
                .setColor('Red')
            ]
        });

        const data = await this.container.client.database.user.findUnique({
            where: {
                userId: interaction.user.id
            },
            select: {
                playlists: true
            }
        })


        if (data?.playlists.length! >= 10) return interaction.followUp({
            embeds: [new EmbedBuilder()
                .setDescription('Maximum amount of playlist reached')
                .setColor('Red')
            ]
        });

        if (data?.playlists.find(obj => obj.name === name)) return interaction.followUp({
            embeds: [new EmbedBuilder()
                .setDescription('That playlist name already exist, please use another name')
                .setColor('Red')
            ]
        });

        return this.container.client.database.playlist.create({
            data: {
                user: {
                    connectOrCreate: {
                        where: {
                            userId: interaction.user.id
                        },
                        create: {
                            userId: interaction.user.id
                        }
                    }
                },
                name: name
            }
        }).then(playlist => {
            return interaction.followUp({
                embeds: [
                    new EmbedBuilder()
                        .setDescription(`Playlist **${playlist.name}** created`)
                        .setColor(interaction.guild?.members.me?.displayHexColor!)
                ]
            })
        })
    }

    public async chatInputDelete(interaction: Subcommand.ChatInputCommandInteraction<"cached">) {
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

        await this.container.client.database.song.deleteMany({
            where: {
                playlistId: playlist.id
            }
        })

        return this.container.client.database.playlist.delete({
            where: {
                id: playlist?.id
            },
            include: {
                songs: true
            }
        }).then(deletedPlaylist => {
            return interaction.followUp({
                embeds: [
                    new EmbedBuilder()
                        .setDescription(`Playlist **${deletedPlaylist.name}** deleted`)
                        .setColor(interaction.guild?.members.me?.displayHexColor!)
                ]
            })
        })
    }

    public async chatInputRename(interaction: Subcommand.ChatInputCommandInteraction<"cached">) {
        await interaction.deferReply();
        const name = interaction.options.getString('name')!;
        const newName = interaction.options.getString('new_name')!;

        if (!/^([a-zA-Z0-9 _-]+)$/.test(newName)) return interaction.followUp({
            embeds: [new EmbedBuilder()
                .setDescription('Playlist name must be number or letter')
                .setColor('Red')
            ]
        });

        const oldPlaylist = await this.container.client.database.playlist.findFirst({
            where: {
                name: name,
                user: {
                    userId: interaction.user.id
                }
            }
        })

        const newPlaylist = await this.container.client.database.playlist.findFirst({
            where: {
                name: newName,
                user: {
                    userId: interaction.user.id
                }
            }
        })

        if (!oldPlaylist) return interaction.followUp({
            embeds: [new EmbedBuilder()
                .setDescription('Playlist not found')
                .setColor('Red')
            ]
        })

        if (newPlaylist) return interaction.followUp({
            embeds: [new EmbedBuilder()
                .setDescription('New playlist name must be different from other playlist')
                .setColor('Red')
            ]
        })

        return this.container.client.database.playlist.update({
            where: {
                id: oldPlaylist?.id
            },
            data: {
                name: newName
            }
        }).then(updatedPlaylist => {
            return interaction.followUp({
                embeds: [
                    new EmbedBuilder()
                        .setDescription(`Playlist **${name}** updated to **${updatedPlaylist.name}**`)
                        .setColor(interaction.guild?.members.me?.displayHexColor!)
                ]
            })
        })
    }

    public async chatInputView(interaction: Subcommand.ChatInputCommandInteraction<"cached">) {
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

        const row = createPlaylistButton(0, playlist.name)
        const embed = generateQueueEmbed(playlist.songs)[0]

        return interaction.editReply({ content: `**Playlist name: **${playlist?.name}\`\`\`ansi\n${embed}\`\`\``, components: [row] });
    }
}

type track = {
    playlistId: string | null;
    info: {
        author: string | null;
        identifier: string;
        isSeekable: boolean;
        isStream: boolean;
        length: number;
        sourceName: string;
        title: string;
        uri: string;
    }
}

function generateQueueEmbed(queue: track[]) {
    const emb = []
    let k = 10;
    for (let i = 0; i < queue.length; i += 10) {
        const current = queue.slice(i, k);
        let j = i;
        k += 10

        emb.push(current.map((track: track) => `\x1b[1;34m${++j}.\x1b[0m \x1b[1;35m${formatTitle(track.info.title)}\x1b[0m \x1b[1;37m-\x1b[0m \x1b[1;34m${track.info.isStream ? "LIVE" : toColonNotation(track.info.length!)}\x1b[0m`).join("\n"));
    }
    return emb;
}