import { ApplyOptions } from "@sapphire/decorators";
import { Command, CommandOptions } from "@sapphire/framework";
import { ActionRowBuilder, ChatInputCommandInteraction, EmbedBuilder, Interaction, StringSelectMenuBuilder, StringSelectMenuOptionBuilder } from "discord.js";
import { toColonNotation } from "../../lib/convertTime";
import { formatTitle } from "../../lib/formatTitle";

@ApplyOptions<CommandOptions>({
    name: "search",
    description: 'Search for a song',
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
                        .setDescription("The song name to search")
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

        const selection = new ActionRowBuilder<StringSelectMenuBuilder>()
            .addComponents(
                new StringSelectMenuBuilder()
                    .setPlaceholder('Please choose what track you want')
                    .setCustomId('select')
                    .setMinValues(1)
                    .setMaxValues(1)
                    .addOptions(result.tracks.map(track =>
                        new StringSelectMenuOptionBuilder()
                            .setLabel(`${track.title}`)
                            .setDescription(`${track.author} | Duration: ${track.isStream ? 'LIVE' : toColonNotation(track.length!)}`)
                            .setValue(`${track.uri}`)
                    )))

        const reply = await interaction.editReply({ components: [selection] })

        const componentCollector = reply.createMessageComponentCollector({ filter: (button: any) => button.user.id === interaction.user.id, time: 30000 });

        componentCollector.on('collect', async (i: Interaction) => {
            if (i.isStringSelectMenu()) {
                await i.deferUpdate();
                let uriFromCollector = i.values[0];
                let trackForPlay = await player?.search(uriFromCollector, { requester: interaction.user.id })

                player?.queue?.add(trackForPlay?.tracks[0]!);
                if (!player?.playing && !player?.paused) player?.play();

                await i.editReply({
                    content: null,
                    embeds: [new EmbedBuilder()
                        .setDescription(`Added ${formatTitle(trackForPlay?.tracks[0]?.title!)} [${interaction.user}]`)
                        .setColor(interaction.guild?.members.me?.displayHexColor!)
                        .setTimestamp()
                    ],
                    components: []
                })

                componentCollector.stop()
            }
        })

        return componentCollector.on('end', async (_i, reason) => {
            if (reason === 'time') {
                reply.edit({
                    content: null,
                    embeds: [new EmbedBuilder()
                        .setDescription(`Search canceled, im waiting too long`)
                        .setColor(interaction.guild?.members.me?.displayHexColor!)
                    ],
                    components: []
                })
            }
        })
    }
}