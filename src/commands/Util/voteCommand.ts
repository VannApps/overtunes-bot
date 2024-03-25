import { ApplyOptions } from '@sapphire/decorators';
import { Command } from '@sapphire/framework';
import { ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
const config = require("../../../config.json");

@ApplyOptions<Command.Options>({
    name: "vote",
    description: 'Get vote link for the bot',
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

        const button = new ButtonBuilder()
            .setStyle(ButtonStyle.Link)
            .setLabel('Vote')
            .setURL(config["vote_link"])

        await interaction.followUp({
            content: `**Click here to vote our bot, with this link you can unlock all features in ${this.container.client.user?.username}**`,
            components: [
                new ActionRowBuilder<ButtonBuilder>().addComponents(button)
            ]
        });
    }
}
