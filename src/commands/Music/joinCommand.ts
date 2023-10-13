import { ApplyOptions } from "@sapphire/decorators";
import { Command, CommandOptions } from "@sapphire/framework";
import { ChatInputCommandInteraction, EmbedBuilder } from "discord.js";

@ApplyOptions<CommandOptions>({
    name: "join",
    description: 'Make me join your voice channel',
    requiredClientPermissions: ["Connect", "Speak", "RequestToSpeak", "Speak"],
    preconditions: ["CanConnect", "SameVoice", "InVoice"],
})

export class MusicCommand extends Command {
    public override registerApplicationCommands(registry: Command.Registry) {
        registry.registerChatInputCommand({
            name: this.name,
            description: this.description
        });
    }

    public override async chatInputRun(interaction: ChatInputCommandInteraction<"cached">) {
        await interaction.deferReply();

        const volume = (await this.container.client.guildSetting(interaction.guild.id)).volume

        await this.container.client.manager.createPlayer({
            guildId: interaction.guildId as string,
            volume: volume,
            textId: interaction.channelId,
            voiceId: interaction.member.voice.channelId as string,
            shardId: interaction.guild.shardId
        })

        interaction.followUp({
            embeds: [new EmbedBuilder()
                .setDescription('Connected to voice channel')
                .setColor(interaction.guild?.members.me?.displayHexColor!)
            ]
        })
    }
}