import { ApplyOptions } from "@sapphire/decorators";
import { Subcommand, SubcommandOptions } from "@sapphire/plugin-subcommands";
import { ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder, PermissionFlagsBits } from "discord.js";

@ApplyOptions<SubcommandOptions>({
    name: "setting",
    description: 'Manage all your Overtunes bot settings',
})

export class SettingCommand extends Subcommand {
    override registerApplicationCommands(registry: Subcommand.Registry) {
        registry.registerChatInputCommand((builder) =>
            builder
                .setName(this.name)
                .setDescription(this.description)
                .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
        );
    };

    public override async chatInputRun(interaction: Subcommand.ChatInputCommandInteraction<"cached">) {
        await interaction.deferReply()

        const linkButton = new ButtonBuilder()
            .setStyle(ButtonStyle.Link)
            .setLabel("Dashboard")
            .setURL(`https://overtunes.vannapps.com/dashboard/${interaction.guild.id}`)

        const row = new ActionRowBuilder<ButtonBuilder>()
            .addComponents(linkButton)

        await interaction.followUp({
            embeds: [
                new EmbedBuilder()
                    .setDescription(`To update or view your guild setting please visit your dashboard [here](https://overtunes.vannapps.com/dashboard/${interaction.guild.id})`)
                    .setColor(interaction.guild?.members.me?.displayHexColor!)
            ],
            components: [row]
        })
    }
}