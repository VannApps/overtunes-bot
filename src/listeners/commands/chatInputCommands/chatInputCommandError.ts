import type { ChatInputCommandErrorPayload, Events } from '@sapphire/framework';
import { Listener, UserError } from '@sapphire/framework';
import { EmbedBuilder } from 'discord.js';

export class UserEvent extends Listener<typeof Events.ChatInputCommandError> {
    run({ context, message: content }: UserError, { interaction }: ChatInputCommandErrorPayload) {
        if (Reflect.get(Object(context), "silent")) return;

        return interaction.reply({
            embeds: [
                new EmbedBuilder()
                    .setAuthor({ name: "Something wrong when running the command", iconURL: undefined, url: "https://discord.gg/hM8U8cHtwu" })
                    .setDescription(`\`\`\`${content}\`\`\``)
                    .setColor("Red")
            ]
        });
    }
}
