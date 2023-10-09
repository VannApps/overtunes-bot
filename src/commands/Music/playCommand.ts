import { ApplyOptions } from "@sapphire/decorators";
import { Command, CommandOptions } from "@sapphire/framework";
import { ChatInputCommandInteraction, EmbedBuilder } from "discord.js";
import { formatTitle } from "../../lib/formatTitle";

@ApplyOptions<CommandOptions>({
    name: "play",
    description: 'Play requested song to your voice channel',
    requiredClientPermissions: ["Connect", "Speak", "RequestToSpeak", "Speak"],
    preconditions: ["CanConnect", "SameVoice", "InVoice"],
})

export class MusicCommand extends Command {
    public override registerApplicationCommands(registry: Command.Registry) {
        registry.registerChatInputCommand((builder) =>
            builder
                .setName(this.name)
                .setDescription(this.description)
                .addStringOption((opt) => (
                    opt
                        .setName("song")
                        .setDescription("The song or playlist to play")
                        .setRequired(true)
                ))
        );
    };

    public override async chatInputRun(interaction: ChatInputCommandInteraction<"cached">) {
        await interaction.deferReply();
        const argument = interaction.options.getString('song')!;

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

        if (player.paused) {
            player.pause(false)
        }

        let result = await player.search(argument, { requester: interaction.user.id, engine: "spotify" })
        if (!result.tracks.length) return interaction.followUp({
            embeds: [new EmbedBuilder()
                .setDescription("No results matching the query found.")
                .setColor("Red")
            ]
        });

        switch (result.type) {
            case "PLAYLIST":
                for (let track of result.tracks) player.queue.add(track)
                if (!player.playing && !player.paused) player.play(undefined, { noReplace: true });

                return interaction.followUp({
                    embeds: [new EmbedBuilder()
                        .setDescription(`Added ${result.tracks.length} tracks from ${result.playlistName}`)
                        .setColor(interaction.guild?.members.me?.displayHexColor!)
                        .setTimestamp()]
                });

            case "TRACK":
                player.queue.add(result.tracks[0])
                if (!player.playing && !player.paused) player.play(undefined, { noReplace: true });

                return interaction.followUp({
                    embeds: [new EmbedBuilder()
                        .setDescription(`Added ${formatTitle(result.tracks[0].title)} [${interaction.user}]`)
                        .setColor(interaction.guild?.members.me?.displayHexColor!)
                        .setTimestamp()]
                });

            default:
                player.queue.add(result.tracks[0])
                if (!player.playing && !player.paused) player.play(undefined, { noReplace: true });

                return interaction.followUp({
                    embeds: [new EmbedBuilder()
                        .setDescription(`Added ${formatTitle(result.tracks[0].title)} [${interaction.user}]`)
                        .setColor(interaction.guild?.members.me?.displayHexColor!)
                        .setTimestamp()]
                });
        }
    }
}