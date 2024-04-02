import type { ChatInputCommandErrorPayload, Events } from '@sapphire/framework';
import { Listener, UserError } from '@sapphire/framework';
import { ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder } from 'discord.js';
const config = require("../../../../config.json");


export class UserEvent extends Listener<typeof Events.ChatInputCommandError> {
    run({ context, message: content }: UserError, { interaction }: ChatInputCommandErrorPayload) {
        if (Reflect.get(Object(context), "silent")) return;

        const button = new ButtonBuilder()
            .setStyle(ButtonStyle.Link)
            .setLabel('Report to support server')
            .setURL(config["support_server_link"])

        return interaction.reply({
            embeds: [
                new EmbedBuilder()
                    .setAuthor({ name: "Something wrong when running the command", iconURL: undefined, url: config["support_server_link"] })
                    .setDescription(`\`\`\`${content}\`\`\``)
                    .setColor("Red")
            ],
            components: [
                new ActionRowBuilder<ButtonBuilder>().addComponents(button)
            ]
        });
    }
}
