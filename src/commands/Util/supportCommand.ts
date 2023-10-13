import { ApplyOptions } from '@sapphire/decorators';
import { Command } from '@sapphire/framework';
import { ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';

@ApplyOptions<Command.Options>({
    name: "support",
    description: 'Get support server for the bot',
})

export class UserCommand extends Command {
    public override registerApplicationCommands(registry: Command.Registry) {
        registry.registerChatInputCommand({
            name: this.name,
            description: this.description
        });
    }

    public override async chatInputRun(interaction: Command.ChatInputCommandInteraction) {
        let support = new ButtonBuilder()
            .setStyle(ButtonStyle.Link)
            .setURL('https://discord.gg/hM8U8cHtwu')
            .setLabel('Support Server')

        const row = new ActionRowBuilder<ButtonBuilder>()
            .addComponents(support)

        await interaction.reply({ content: `Click here to join support server`, components: [row] });
    }
}
