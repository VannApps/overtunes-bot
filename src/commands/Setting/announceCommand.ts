import { ApplyOptions } from "@sapphire/decorators";
import { Command, CommandOptions, container } from "@sapphire/framework";
import { ChatInputCommandInteraction, EmbedBuilder } from "discord.js";

@ApplyOptions<CommandOptions>({
    name: "announce",
    description: `Toggle wether ${container.client.user?.displayName} announce when song starts`,
})

export class MusicCommand extends Command {
    public override registerApplicationCommands(registry: Command.Registry) {
        registry.registerChatInputCommand((builder) =>
            builder
                .setName("setting")
                .setDescription("Setting command")
                .addSubcommand((opt) => (
                    opt
                        .setName(this.name)
                        .setDescription(this.description)
                ))
        );
    }

    public override async chatInputRun(interaction: ChatInputCommandInteraction<"cached">) {
        await interaction.deferReply();

        const data = await this.container.client.database.setting.findFirst({
            where: {
                guildId: interaction.guild.id
            },
        })


        console.log(data?.announceWhenPlay, !data?.announceWhenPlay)

        const updated = await this.container.client.database.setting.update({
            where: {
                guildId: interaction.guildId
            },
            data: {
                announceWhenPlay: !data?.announceWhenPlay
            }
        })


        await interaction.followUp({
            embeds: [
                new EmbedBuilder()
                    .setDescription(`**Tracks Announcement** is now ${updated?.announceWhenPlay ? "enabled" : "disabled"}`)
                    .setColor(interaction.guild?.members.me?.displayHexColor!)
            ]
        })
    }
}