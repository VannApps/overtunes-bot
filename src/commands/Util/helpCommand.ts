import { ApplyOptions } from '@sapphire/decorators';
import { Command } from '@sapphire/framework';
import { ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder } from 'discord.js';
const config = require("../../../config.json");

@ApplyOptions<Command.Options>({
    name: "help",
    description: 'Get information about Overtunes',
})
export class UserCommand extends Command {
    public override registerApplicationCommands(registry: Command.Registry) {
        registry.registerChatInputCommand({
            name: this.name,
            description: this.description
        });
    }

    public override async chatInputRun(interaction: Command.ChatInputCommandInteraction) {
        await interaction.deferReply()
        const playCommandId = this.container.client.application?.commands.cache.find(cmd => cmd.name === "play")?.id

        let embed = new EmbedBuilder()
            .setAuthor({ name: this.container.client.user?.username as string, iconURL: this.container.client.user?.displayAvatarURL(), url: `${config["invite_link"]}` })
            .setDescription(`${this.container.client.user?.username} is the Best Music Bot for Discord, it support Spotify, Soundcloud, Deezer and more!\n\nTo get started, join voice channel and </play:${playCommandId}> a song, You can use this command for Links, Song title, or Playlist link`)
            .setColor(interaction.guild?.members.me?.displayHexColor!)
            .addFields([
                {
                    name: "Commands",
                    value: `You can see full list of commands [here](${config["commands_link"]})`
                },
                {
                    name: "Support",
                    value: `You can [click here](${config["support_server_link"]}), if you having trouble or having question about ${this.container.client.user?.username}`
                },
                {
                    name: `Add ${this.container.client.user?.username} to your server`,
                    value: `${this.container.client.user?.username} can easily added to as many servers you want by clicking [here](${config["invite_link"]})`
                }
            ])

        return interaction.followUp({
            embeds: [embed],
            components: [new ActionRowBuilder<ButtonBuilder>()
                .addComponents(
                    new ButtonBuilder()
                        .setStyle(ButtonStyle.Link)
                        .setLabel('Commands')
                        .setURL(config["commands_link"])
                )
                .addComponents(
                    new ButtonBuilder()
                        .setStyle(ButtonStyle.Link)
                        .setLabel('Support')
                        .setURL(config["support_server_link"])
                )
                .addComponents(
                    new ButtonBuilder()
                        .setStyle(ButtonStyle.Link)
                        .setLabel('Add to your server')
                        .setURL(config["invite_link"])
                )
                .addComponents(
                    new ButtonBuilder()
                        .setStyle(ButtonStyle.Link)
                        .setLabel('Official website')
                        .setURL(config["official_website"])
                )
            ]
        })
    }
}
