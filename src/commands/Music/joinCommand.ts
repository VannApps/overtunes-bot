import { ApplyOptions } from "@sapphire/decorators";
import { Command, CommandOptions } from "@sapphire/framework";
import { ChatInputCommandInteraction, EmbedBuilder } from "discord.js";
import { PlayerState } from "kazagumo";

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
        const player = await this.container.client.manager.createPlayer({
            guildId: interaction.guildId as string,
            volume: 75,
            textId: interaction.channelId,
            voiceId: interaction.member.voice.channelId as string,
            shardId: interaction.guild.shardId
        })

        if (player.state !== PlayerState.CONNECTED) {
            player.connect();
        }

        interaction.reply({
            embeds: [new EmbedBuilder()
                .setDescription('Connected to voice channel')
                .setColor(interaction.guild?.members.me?.displayHexColor!)
            ]
        })
    }
}