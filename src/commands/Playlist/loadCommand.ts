import { ApplyOptions } from "@sapphire/decorators";
import { Subcommand, SubcommandOptions } from "@sapphire/plugin-subcommands";
import axios from "axios";
import { EmbedBuilder } from "discord.js";
import { KazagumoTrack } from "kazagumo";
import { TUserPlaylist } from "#typings/userPlaylists";
import { apiAuth, apiBaseUrl } from "#config/env";

@ApplyOptions<SubcommandOptions>({
    name: "Load",
    description: "Load your saved playlist",
    subcommands: [
        {
            name: 'playlist',
            chatInputRun: 'chatInputPlaylist'
        },
    ],
    preconditions: ["SameVoice", "InVoice"]
})

export class PlaylistCommand extends Subcommand {
    public override registerApplicationCommands(registry: Subcommand.Registry) {
        registry.registerChatInputCommand((builder) =>
            builder
                .setName(this.name)
                .setDescription(this.description)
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

        let player = this.container.client.manager.getPlayer(interaction.guild?.id!);
        const volume = (await this.container.client.guildSetting(interaction.guild.id)).volume

        if (!player) {
            player = await this.container.client.manager.createPlayer({
                guildId: interaction.guildId as string,
                volume: volume,
                textId: interaction.channelId,
                voiceId: interaction.member?.voice.channelId as string,
                shardId: interaction.guild.shardId
            })
        }

        return axios.post(`${apiBaseUrl}/playlist/${interaction.user.id}`, {
            name: name,
        }, {
            headers: {
                "Content-Type": "application/json",
                "Authorization": apiAuth as string
            }
        }).then(response => {
            const playlist: TUserPlaylist = response.data.data

            const queue = playlist.songs.map(song => (
                new KazagumoTrack({
                    encoded: song.track as string,
                    info: {
                        position: 0,
                        author: song.info.author as string,
                        identifier: song.info.identifier,
                        isSeekable: song.info.isSeekable,
                        isStream: song.info.isStream,
                        length: song.info.length,
                        sourceName: song.info.sourceName,
                        title: song.info.title,
                        uri: song.info.uri,
                    },
                    requester: interaction.user,
                    pluginInfo: undefined
                },
                    interaction.user.id
                )))

            player?.queue.add(queue)
            if (!player?.playing && !player?.paused) player?.play(undefined, { noReplace: true });

            return interaction.followUp({
                embeds: [
                    new EmbedBuilder()
                        .setDescription(`Added ${playlist.songs.length} tracks from **${playlist.name}**`)
                        .setColor(interaction.guild?.members.me?.displayHexColor!)
                ]
            })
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