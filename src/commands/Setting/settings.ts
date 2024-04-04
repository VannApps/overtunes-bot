import { ApplyOptions } from "@sapphire/decorators";
import { Subcommand, SubcommandOptions } from "@sapphire/plugin-subcommands";
import { EmbedBuilder, PermissionFlagsBits } from "discord.js";
import { TGuildSetting } from "#typings/guildSetting";
import { FetchResultTypes, fetch } from "@sapphire/fetch";
import { apiAuth, apiBaseUrl } from "#config/env";

@ApplyOptions<SubcommandOptions>({
    name: "setting",
    description: 'Manage all your Overtunes bot settings',
    subcommands: [
        {
            name: 'djonly',
            chatInputRun: 'chatInputDJOnly',
            preconditions: ["PremCommand"],
            requiredUserPermissions: ["ManageGuild"]
        },
        {
            name: '247',
            chatInputRun: 'chatInput247',
            preconditions: ["PremCommand"],
            requiredUserPermissions: ["ManageGuild"]
        },
        {
            name: 'volume',
            chatInputRun: 'chatInputVolume',
            preconditions: ["PremCommand"],
            requiredUserPermissions: ["ManageGuild"]
        },
        {
            name: 'announce',
            chatInputRun: 'chatInputAnnounce',
            preconditions: ["PremCommand"],
            requiredUserPermissions: ["ManageGuild"]
        },
        {
            name: 'list',
            chatInputRun: 'chatInputList'
        },
    ],
})

export class SettingCommand extends Subcommand {
    override registerApplicationCommands(registry: Subcommand.Registry) {
        registry.registerChatInputCommand((builder) =>
            builder
                .setName(this.name)
                .setDescription(this.description)
                .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
                .addSubcommand((command) =>
                    command
                        .setName("djonly")
                        .setDescription("Toggle Djonly commands mode, so the bot will only allow the DJ to use the commands")
                )
                .addSubcommand((command) =>
                    command
                        .setName("247")
                        .setDescription("Enabled 247 mode, so the bot will not leave a channel")
                )
                .addSubcommand((command) =>
                    command
                        .setName("volume")
                        .setDescription("Change default volume when the bot joins a voice channel")
                        .addNumberOption((opt) => (
                            opt
                                .setName("volume")
                                .setDescription("Volume number")
                                .setRequired(true)
                                .setMaxValue(300)
                                .setMinValue(0)
                        ))
                )
                .addSubcommand((command) =>
                    command
                        .setName("announce")
                        .setDescription("Toggle wether Overtunes announce when song starts")
                )
                .addSubcommand((command) =>
                    command
                        .setName("list")
                        .setDescription("See all available settings")
                )
        );
    };

    public async chatInputDJOnly(interaction: Subcommand.ChatInputCommandInteraction<"cached">) {
        await interaction.deferReply();

        const data = await this.container.client.guildSetting(interaction.guildId)

        const updated = await this.updateSetting("DJMode", !data.DJMode, interaction.guildId)

        await interaction.followUp({
            embeds: [
                new EmbedBuilder()
                    .setDescription(updated?.DJMode ? 'DjOnly mode **Activated**, make sure you have role named **DJ** at your server' : 'DjOnly mode **Deactivated**')
                    .setColor(interaction.guild?.members.me?.displayHexColor!)
            ]
        })
    }

    public async chatInput247(interaction: Subcommand.ChatInputCommandInteraction<"cached">) {
        await interaction.deferReply();

        const data = await this.container.client.guildSetting(interaction.guildId)

        const updated = await this.updateSetting("stayInChannel", !data.stayInChannel, interaction.guildId)

        await interaction.followUp({
            embeds: [
                new EmbedBuilder()
                    .setDescription(`**24/7** mode ${updated?.stayInChannel ? "enabled" : "disabled"}`)
                    .setColor(interaction.guild?.members.me?.displayHexColor!)
            ]
        })
    }

    public async chatInputVolume(interaction: Subcommand.ChatInputCommandInteraction<"cached">) {
        await interaction.deferReply()
        const volume = interaction.options.getNumber('volume')!;

        await this.updateSetting("volume", volume, interaction.guildId)

        return interaction.followUp({
            embeds: [new EmbedBuilder()
                .setDescription(`Default player volume set to: **${volume}%**`)
                .setColor(interaction.guild?.members.me?.displayHexColor!)]
        });
    }

    public async chatInputAnnounce(interaction: Subcommand.ChatInputCommandInteraction<"cached">) {
        await interaction.deferReply();

        const data = await this.container.client.guildSetting(interaction.guildId)

        const updated = await this.updateSetting("announceWhenPlay", !data.announceWhenPlay, interaction.guildId)

        await interaction.followUp({
            embeds: [
                new EmbedBuilder()
                    .setDescription(`**Tracks Announcement** is now ${updated?.announceWhenPlay ? "enabled" : "disabled"}`)
                    .setColor(interaction.guild?.members.me?.displayHexColor!)
            ]
        })
    }

    public async chatInputList(interaction: Subcommand.ChatInputCommandInteraction<"cached">) {
        await interaction.deferReply();

        const data = await this.container.client.guildSetting(interaction.guildId)

        await interaction.followUp({
            embeds: [
                new EmbedBuilder()
                    .setTitle(`${interaction.guild.name}'s Settings`)
                    .setDescription(`
\`\`\`ansi\n
\x1b[1;34mDJ Mode \x1b[0m                : \x1b[1;37m${data.DJMode ? "✅" : "❌"}\x1b[0m
\x1b[1;34mAnnounce When Playing \x1b[0m  : \x1b[1;37m${data.announceWhenPlay ? "✅" : "❌"}\x1b[0m
\x1b[1;34mBot Stay In Channel \x1b[0m    : \x1b[1;37m${data.stayInChannel ? "✅" : "❌"}\x1b[0m
\x1b[1;34mPlayer Default Volume \x1b[0m  : \x1b[1;37m${data.volume}%\x1b[0m
\x1b[1;34mBot Language \x1b[0m           : \x1b[1;37m${data.language}\x1b[0m
\`\`\`
                    `)
                    .setColor(interaction.guild?.members.me?.displayHexColor!)
            ]
        })
    }

    private async updateSetting(key: keyof TGuildSetting, value: TGuildSetting[keyof TGuildSetting], guildId: string): Promise<TGuildSetting> {
        const response = await fetch(`${apiBaseUrl}/guild/${guildId}`, {
            method: "post",
            headers: {
                "Content-Type": "application/json",
                "Authorization": apiAuth as string
            },
            body: JSON.stringify({
                [key]: value
            })
        }, FetchResultTypes.JSON) as { data: TGuildSetting }

        const updated = response.data

        return updated
    }
}