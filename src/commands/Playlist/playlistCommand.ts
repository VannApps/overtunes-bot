import { ApplyOptions } from "@sapphire/decorators";
import { Subcommand, SubcommandOptions } from "@sapphire/plugin-subcommands";
import { EmbedBuilder } from "discord.js";
import createPlaylistButton from "#lib/playlistButtons";
import { formatTitle } from "#lib/formatTitle";
import { toColonNotation } from "#lib/convertTime";
import { TSong, TUserPlaylist } from "#typings/userPlaylists";
import { AxiosError } from "axios";

@ApplyOptions<SubcommandOptions>({
    name: "playlist",
    description: "Manage your saved playlist",
    subcommands: [
        {
            name: 'list',
            chatInputRun: 'chatInputList'
        },
        {
            name: 'create',
            chatInputRun: 'chatInputCreate',
            preconditions: ["VoteRequired"]
        },
        {
            name: 'delete',
            chatInputRun: 'chatInputDelete',
            preconditions: ["VoteRequired"]
        },
        {
            name: 'rename',
            chatInputRun: 'chatInputRename',
            preconditions: ["VoteRequired"]
        },
        {
            name: 'view',
            chatInputRun: 'chatInputView'
        },
    ],
})

export class PlaylistCommand extends Subcommand {
    public override registerApplicationCommands(registry: Subcommand.Registry) {
        registry.registerChatInputCommand((builder) =>
            builder
                .setName(this.name)
                .setDescription(this.description)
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

        let data: TUserPlaylist[] = await this.container.client.api.get<TUserPlaylist[]>(`/playlist/${interaction.user.id}`)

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

        return this.container.client.api.put(`/playlist/${interaction.user.id}`, {
            name: name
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

        return this.container.client.api.delete(`/playlist/${interaction.user.id}`, {
            name: name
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

        return this.container.client.api.patch(`/playlist/${interaction.user.id}`, {
            old_name: name,
            new_name: newName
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

        return this.container.client.api.post<TUserPlaylist>(`/playlist/${interaction.user.id}`, {
            name: name,
        }).then(response => {
            const playlist = response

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


function generateQueueEmbed(queue: TSong[]) {
    const emb = []
    let k = 10;
    for (let i = 0; i < queue.length; i += 10) {
        const current = queue.slice(i, k);
        let j = i;
        k += 10

        emb.push(current.map((track: TSong) => `\x1b[1;34m${++j}.\x1b[0m \x1b[1;35m${formatTitle(track.info.title)}\x1b[0m \x1b[1;37m-\x1b[0m \x1b[1;34m${track.info.isStream ? "LIVE" : toColonNotation(track.info.length!)}\x1b[0m`).join("\n"));
    }
    return emb;
}