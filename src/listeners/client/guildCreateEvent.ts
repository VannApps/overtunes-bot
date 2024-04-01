import { Listener, ListenerOptions } from "@sapphire/framework";
import { ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType, EmbedBuilder, Guild, TextBasedChannel } from "discord.js";
import { ApplyOptions } from "@sapphire/decorators";
const config = require("../../../config.json")

@ApplyOptions<ListenerOptions>({
    event: "guildCreate"
})

export class guildCreateEvent extends Listener {
    public async run(guild: Guild) {
        const channel = guild.channels.cache.filter(ch => (ch.type === ChannelType.GuildText) && (ch.permissionsFor(this.container.client.user!)?.has("SendMessages"))).first() as TextBasedChannel;

        const commands = new ButtonBuilder()
            .setLabel("My Commands List")
            .setStyle(ButtonStyle.Link)
            .setURL(config["commands_link"])

        const support = new ButtonBuilder()
            .setLabel("My Support Server")
            .setStyle(ButtonStyle.Link)
            .setURL(config["support_server_link"])

        const invite = new ButtonBuilder()
            .setLabel("Want to add me to other server?")
            .setStyle(ButtonStyle.Link)
            .setURL(config["invite_link"])

        const website = new ButtonBuilder()
            .setLabel("My Official Website")
            .setStyle(ButtonStyle.Link)
            .setURL(config["official_website"])

        const row = new ActionRowBuilder<ButtonBuilder>()
            .addComponents([commands, support, website])

        const row2 = new ActionRowBuilder<ButtonBuilder>()
            .addComponents([invite])

        channel.send({
            embeds: [
                new EmbedBuilder()
                    .setTitle(`Hi, Thanks for inviting ${this.container.client.user?.displayName}`)
                    .setThumbnail(this.container.client.user?.avatarURL()!)
                    .setColor(0x7f9ef8)
                    .setFooter({
                        text: "For more information you can use button below"
                    })
                    .setDescription(`
Thanks for adding me to your beautiful server!

You can start play music to your Voice Channel by typing </play:1157384553250431057>
If you want to change my default settings, you can type </setting:1161014310101844020>  
`)
            ],
            components: [row, row2]
        }).catch(() => null)
    }
}