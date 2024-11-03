import { kofiComponent } from '#lib/buttonComponents';
import { ApplyOptions } from '@sapphire/decorators';
import { Command } from '@sapphire/framework';

@ApplyOptions<Command.Options>({
    name: "donate",
    description: 'Help us keep the bot running by donating!',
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
            content: `**Click here to donate to Overtunes, and keep the bot running!**`,
            components: [
                kofiComponent
            ]
        });
    }
}
