import { ApplyOptions } from '@sapphire/decorators';
import { Command } from '@sapphire/framework';
import { ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';

@ApplyOptions<Command.Options>({
    name: "invite",
    description: 'Get invite link for the bot',
})
export class UserCommand extends Command {
    public override registerApplicationCommands(registry: Command.Registry) {
        registry.registerChatInputCommand({
            name: this.name,
            description: this.description
        });
    }

    public override async chatInputRun(interaction: Command.ChatInputCommandInteraction) {
        let button = new ButtonBuilder()
            .setStyle(ButtonStyle.Link)
            .setLabel(`Invite ${this.container.client.user?.username}`)
            .setURL('https://overtunes.me/invite')

        const row = new ActionRowBuilder<ButtonBuilder>()
            .addComponents(button)

        await interaction.reply({ content: `Click here to invite ${this.container.client.user?.username}`, components: [row] });
    }
}
