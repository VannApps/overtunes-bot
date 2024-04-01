import { Events } from '@sapphire/framework';
import { Listener } from '@sapphire/framework';
import type { Message } from 'discord.js';
import { EmbedBuilder } from 'discord.js';

export class UserEvent extends Listener<typeof Events.MentionPrefixOnly> {
    public override async run(message: Message) {
        return message.channel.send({
            embeds: [
                new EmbedBuilder()
                    .setColor(message.guild?.members.me?.displayHexColor!)
                    .setDescription(`Hi, ${message.author} to begin playing music, you can type \`/play\``)
            ]
        }).catch(() => null);
    }
}
