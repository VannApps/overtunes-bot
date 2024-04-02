import { ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import config from "../../config.json"

const overtunes1 = new ButtonBuilder()
    .setStyle(ButtonStyle.Link)
    .setLabel('Overtunes')
    .setURL(config["invite_link"])

const overtunes2 = new ButtonBuilder()
    .setStyle(ButtonStyle.Link)
    .setLabel('Overtunes 2')
    .setURL(config["invite_link"] + "/2")

const overtunes3 = new ButtonBuilder()
    .setStyle(ButtonStyle.Link)
    .setLabel('Overtunes 3')
    .setURL(config["invite_link"] + "/3")

const community = new ButtonBuilder()
    .setStyle(ButtonStyle.Link)
    .setLabel('Community Server')
    .setURL(config["support_server_link"])

export const inviteComponent = new ActionRowBuilder<ButtonBuilder>()
    .addComponents(overtunes1)
    .addComponents(overtunes2)
    .addComponents(overtunes3)
    .addComponents(community)