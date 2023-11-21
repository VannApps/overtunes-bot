import { ApplyOptions } from '@sapphire/decorators';
import { Command } from '@sapphire/framework';
const config = require("../../../config.json");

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
        await interaction.deferReply()
        await interaction.followUp({ content: `**Click here to join support server** [⠀](${config["support_server_link"]} 'Overtunes lounge')` });
    }
}
