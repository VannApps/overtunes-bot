import { ApplyOptions } from '@sapphire/decorators';
import { Listener, UserError, } from '@sapphire/framework';
import { ChatInputSubcommandDeniedPayload, SubcommandPluginEvents } from '@sapphire/plugin-subcommands';
import { EmbedBuilder } from 'discord.js';

@ApplyOptions<Listener.Options>({
    event: SubcommandPluginEvents.ChatInputSubcommandDenied
})

export class UserEvent extends Listener<typeof SubcommandPluginEvents.ChatInputSubcommandDenied> {
    public override async run({ message: content }: UserError, { interaction }: ChatInputSubcommandDeniedPayload) {

        return interaction.reply({
            embeds: [
                new EmbedBuilder()
                    .setDescription(content)
                    .setColor("Red")
            ]
        });
    }
}
