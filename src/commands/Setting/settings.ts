import { Subcommand } from "@sapphire/plugin-subcommands";
import { ChatInputCommandInteraction, EmbedBuilder } from "discord.js";

export class SettingCommand extends Subcommand {
    public constructor(context: Subcommand.Context, options: Subcommand.Options) {
        super(context, {
            ...options,
            name: "setting",
            subcommands: [
                { name: 'djonly', chatInputRun: 'chatInputDJOnly' },
                { name: '247', chatInputRun: 'chatInput247' },
                { name: 'volume', chatInputRun: 'chatInputVolume' },
                { name: 'announce', chatInputRun: 'chatInputAnnounce' },
            ]
        });
    }

    override registerApplicationCommands(registry: Subcommand.Registry) {
        registry.registerChatInputCommand((builder) =>
            builder
                .setName("setting")
                .setDescription("Setting command")
                .addSubcommand((command) => command.setName('list').setDescription('List vips'))
                .addSubcommand((opt) => (
                    opt
                        .setName("djonly")
                        .setDescription("Toggle Djonly commands mode, so the bot will only allow the DJ to use the commands")
                ))
                .addSubcommand((opt) => (
                    opt
                        .setName("247")
                        .setDescription("Enabled 247 mode, so the bot will not leave a channel")
                ))
                .addSubcommand((opt) => (
                    opt
                        .setName("volume")
                        .setDescription("Change default volume when the bot joins a voice channel")
                ))
                .addSubcommand((opt) => (
                    opt
                        .setName("announce")
                        .setDescription("Toggle wether Overtunes announce when song starts")
                ))
        );
    }

    public async chatInputDJOnly(interaction: ChatInputCommandInteraction<"cached">) {
        await interaction.deferReply();

        const data = await this.container.client.guildSetting(interaction.guildId)

        const updated = await this.container.client.database.guild.update({
            where: {
                guildId: interaction.guildId
            },
            data: {
                DJMode: !data?.DJMode
            },
        })

        await interaction.followUp({
            embeds: [
                new EmbedBuilder()
                    .setDescription(updated?.DJMode ? 'DjOnly mode **Activated**, make sure you have role named **DJ** at your server' : 'DjOnly mode **Deactivated**')
                    .setColor(interaction.guild?.members.me?.displayHexColor!)
            ]
        })
    }

    public async chatInput247(interaction: ChatInputCommandInteraction<"cached">) {
        await interaction.deferReply();

        const data = await this.container.client.guildSetting(interaction.guildId)

        const updated = await this.container.client.database.guild.update({
            where: {
                guildId: interaction.guildId
            },
            data: {
                stayInChannel: !data?.stayInChannel
            },
        })

        await interaction.followUp({
            embeds: [
                new EmbedBuilder()
                    .setDescription(`**24/7** mode ${updated?.announceWhenPlay ? "enabled" : "disabled"}`)
                    .setColor(interaction.guild?.members.me?.displayHexColor!)
            ]
        })
    }

    public async chatInputVolume(interaction: ChatInputCommandInteraction<"cached">) {
        const volume = interaction.options.getNumber('volume')!;

        if (isNaN(volume)) return interaction.reply({
            embeds: [new EmbedBuilder()
                .setDescription("Volume must be a **Number**")
                .setColor("Red")]
        })

        await this.container.client.database.guild.update({
            where: {
                guildId: interaction.guildId
            },
            data: {
                volume: volume
            }
        })

        return interaction.reply({
            embeds: [new EmbedBuilder()
                .setDescription(`Default player volume set to: **${volume}%**`)
                .setColor(interaction.guild?.members.me?.displayHexColor!)]
        });
    }

    public async chatInputAnnounce(interaction: ChatInputCommandInteraction<"cached">) {
        await interaction.deferReply();

        const data = await this.container.client.guildSetting(interaction.guildId)

        const updated = await this.container.client.database.guild.update({
            where: {
                guildId: interaction.guildId
            },
            data: {
                announceWhenPlay: !data?.announceWhenPlay
            },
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