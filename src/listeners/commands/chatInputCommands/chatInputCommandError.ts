import type { ChatInputCommandErrorPayload, Events } from '@sapphire/framework';
import { Listener, UserError } from '@sapphire/framework';
import { EmbedBuilder } from 'discord.js';
const config = require("../../../../config.json");


export class UserEvent extends Listener<typeof Events.ChatInputCommandError> {
    run({ context, message: content }: UserError, { interaction }: ChatInputCommandErrorPayload) {
        if (Reflect.get(Object(context), "silent")) return;

        return interaction.reply({
            content: `[⠀](${config["support_server_link"]} 'Overtunes lounge')`,
            embeds: [
                new EmbedBuilder()
                    .setAuthor({ name: "Something wrong when running the command", iconURL: undefined, url: config["support_server_link"] })
                    .setDescription(`\`\`\`${content}\`\`\``)
                    .setColor("Red")
            ]
        });
    }
}
