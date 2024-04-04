import { ApplyOptions } from "@sapphire/decorators";
import { Subcommand, SubcommandOptions } from "@sapphire/plugin-subcommands";
import axios, { AxiosError } from "axios";
import { EmbedBuilder } from "discord.js";
import { apiAuth, apiBaseUrl } from "#config/env";
import { convertKazagumoTrackToTrack } from "#lib/convertKazagumoTrack";

@ApplyOptions<SubcommandOptions>({
    name: "save",
    description: "Save current playing song or queue to playlist",
    subcommands: [
        {
            name: 'current',
            chatInputRun: 'chatInputCurrent'
        },
        {
            name: 'queue',
            chatInputRun: 'chatInputQueue'
        },
    ],
    preconditions: ["HavePlayer", "HaveQueue", "SameVoice", "InVoice", "PremCommand"],
})

export class PlaylistCommand extends Subcommand {
    public override registerApplicationCommands(registry: Subcommand.Registry) {
        registry.registerChatInputCommand((builder) =>
            builder
                .setName(this.name)
                .setDescription(this.description)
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

        const player = this.container.client.manager.getPlayer(interaction.guild?.id!);

        if (player?.queue.current?.isStream || !player?.queue.current?.isSeekable) return interaction.followUp({
            embeds: [new EmbedBuilder()
                .setDescription('Cannot save stream or non seek able song to playlist')
                .setColor('Red')
            ]
        })

        const currentSong = convertKazagumoTrackToTrack(player?.queue.current!)

        return axios.put(`${apiBaseUrl}/playlist/${interaction.user.id}/single`, {
            name: name,
            ...currentSong
        }, {
            headers: {
                "Content-Type": "application/json",
                "Authorization": apiAuth as string
            }
        }).then(() => {
            return interaction.followUp({
                embeds: [
                    new EmbedBuilder()
                        .setDescription(`Added ${currentSong.info.title} to **${name}**`)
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

    public async chatInputQueue(interaction: Subcommand.ChatInputCommandInteraction<"cached">) {
        await interaction.deferReply();
        const name = interaction.options.getString('name')!;

        if (!/^([a-zA-Z0-9 _-]+)$/.test(name)) return interaction.followUp({
            embeds: [new EmbedBuilder()
                .setDescription('Playlist name must be number or letter')
                .setColor('Red')
            ]
        });

        const player = this.container.client.manager.getPlayer(interaction.guild?.id!);
        const currentQueue = player?.queue.filter(song => song.isSeekable && !song.isStream).map(song => (convertKazagumoTrackToTrack(song)))!

        return axios.put(`${apiBaseUrl}/playlist/${interaction.user.id}/multiple`, {
            name: name,
            tracks: currentQueue
        }, {
            headers: {
                "Content-Type": "application/json",
                "Authorization": apiAuth as string
            }
        }).then(() => {
            return interaction.followUp({
                embeds: [
                    new EmbedBuilder()
                        .setDescription(`Added ${currentQueue.length} songs to **${name}**`)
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
}