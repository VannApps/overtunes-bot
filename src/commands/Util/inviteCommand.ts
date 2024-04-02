import { inviteComponent } from '#lib/inviteBotComponent';
import { ApplyOptions } from '@sapphire/decorators';
import { Command } from '@sapphire/framework';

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
        await interaction.deferReply()

        await interaction.followUp({
            content: `**Click here to invite Overtunes**`,
            components: [
                inviteComponent
            ]
        });
    }
}
