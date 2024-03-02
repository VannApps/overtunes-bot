import { ApplyOptions } from "@sapphire/decorators";
import { Subcommand, SubcommandOptions } from "@sapphire/plugin-subcommands";
import { EmbedBuilder } from "discord.js";
import createPlaylistButton from "../../lib/playlistButtons";
import { formatTitle } from "../../lib/formatTitle";
import { toColonNotation } from "../../lib/convertTime";
import { TUserPlaylist } from "../../types/userPlaylists";
import axios, { AxiosError } from "axios";
import { FetchResultTypes, fetch } from "@sapphire/fetch";

@ApplyOptions<SubcommandOptions>({
    name: "playlist",
    subcommands: [
        { name: 'list', chatInputRun: 'chatInputList' },
        { name: 'create', chatInputRun: 'chatInputCreate' },
        { name: 'delete', chatInputRun: 'chatInputDelete' },
        { name: 'rename', chatInputRun: 'chatInputRename' },
        { name: 'view', chatInputRun: 'chatInputView' },
    ],
    preconditions: ["PremCommand"]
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

        let { data }: { data: TUserPlaylist[] } = await fetch(`${process.env.API_BASE_URL}/playlist/${interaction.user.id}`, {
            method: "get",
            headers: {
                "Authorization": process.env.API_AUTH as string
            }
        }, FetchResultTypes.JSON)

        if (!data || !data.length) return interaction.followUp({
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
                    .setDescription(`\`\`\`ansi\n${data?.map((p, i) => `\x1b[1;34m${i + 1}.\x1b[0m  \x1b[1;37m${p.name}\x1b[0m`).join("\n")}\`\`\``)
            ]
        })
    }

    public async chatInputCreate(interaction: Subcommand.ChatInputCommandInteraction<"cached">) {
        await interaction.deferReply();
        const name = interaction.options.getString('name', true);

        return axios.put(`${process.env.API_BASE_URL}/playlist/${interaction.user.id}`, {
            name: name
        }, {
            headers: {
                "Content-Type": "application/json",
                "Authorization": process.env.API_AUTH as string
            }
        }).then(() => {
            return interaction.followUp({
                embeds: [
                    new EmbedBuilder()
                        .setDescription(`Playlist **${name}** created`)
                        .setColor(interaction.guild?.members.me?.displayHexColor!)
                ]
            })
        }).catch((err: AxiosError) => {
            const { message } = err.response?.data as { message: string }

            return interaction.followUp({
                embeds: [new EmbedBuilder()
                    .setDescription(`${message}`)
                    .setColor('Red')
                ]
            });
        })
    }

    public async chatInputDelete(interaction: Subcommand.ChatInputCommandInteraction<"cached">) {
        await interaction.deferReply();
        const name = interaction.options.getString('name')!;

        return axios.delete(`${process.env.API_BASE_URL}/playlist/${interaction.user.id}`, {
            headers: {
                "Content-Type": "application/json",
                "Authorization": process.env.API_AUTH as string
            },
            data: {
                name: name
            }
        }).then(() => {
            return interaction.followUp({
                embeds: [
                    new EmbedBuilder()
                        .setDescription(`Playlist **${name}** deleted`)
                        .setColor(interaction.guild?.members.me?.displayHexColor!)
                ]
            })
        }).catch((err: AxiosError) => {
            const { message } = err.response?.data as { message: string }

            return interaction.followUp({
                embeds: [new EmbedBuilder()
                    .setDescription(`${message}`)
                    .setColor('Red')
                ]
            });
        })
    }

    public async chatInputRename(interaction: Subcommand.ChatInputCommandInteraction<"cached">) {
        await interaction.deferReply();
        const name = interaction.options.getString('name')!;
        const newName = interaction.options.getString('new_name')!;

        return axios.patch(`${process.env.API_BASE_URL}/playlist/${interaction.user.id}`, {
            old_name: name,
            new_name: newName
        }, {
            headers: {
                "Content-Type": "application/json",
                "Authorization": process.env.API_AUTH as string
            }
        }).then(() => {
            return interaction.followUp({
                embeds: [
                    new EmbedBuilder()
                        .setDescription(`Playlist **${name}** updated to **${newName}**`)
                        .setColor(interaction.guild?.members.me?.displayHexColor!)
                ]
            })
        }).catch((err: AxiosError) => {
            const { message } = err.response?.data as { message: string }

            return interaction.followUp({
                embeds: [new EmbedBuilder()
                    .setDescription(`${message}`)
                    .setColor('Red')
                ]
            });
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

        return axios.post(`${process.env.API_BASE_URL}/playlist/${interaction.user.id}`, {
            name: name,
        }, {
            headers: {
                "Content-Type": "application/json",
                "Authorization": process.env.API_AUTH as string
            }
        }).then(response => {
            const playlist = response.data.data

            const row = createPlaylistButton(0, playlist.name)
            const embed = generateQueueEmbed(playlist.songs)[0]

            return interaction.editReply({ content: `**Playlist name: **${playlist?.name}\`\`\`ansi\n${embed}\`\`\``, components: [row] });
        }).catch(() => {
            return interaction.followUp({
                embeds: [new EmbedBuilder()
                    .setDescription('Playlist not found')
                    .setColor('Red')
                ]
            })
        })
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