import { ApplyOptions } from '@sapphire/decorators';
import { Command } from '@sapphire/framework';
import { ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';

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
        let support = new ButtonBuilder()
            .setStyle(ButtonStyle.Link)
            .setLabel('Vote')
            .setURL('https://top.gg/bot/873101608467185684/vote/')

        const row = new ActionRowBuilder<ButtonBuilder>()
            .addComponents(support)

        await interaction.reply({ content: `Click here to vote our bot, with this link you can unlock all features in all ${this.container.client.user?.username}`, components: [row] });
    }
}
