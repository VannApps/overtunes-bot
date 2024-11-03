import { ActionRowBuilder, ButtonBuilder, EmbedBuilder } from "discord.js"
import Overtunes from "src/structures/overtunes"
import { KazagumoPlayer } from "kazagumo"
import { inviteComponent, kofiComponent } from "./buttonComponents"

export type Result = {
    embed: EmbedBuilder,
    component?: ActionRowBuilder<ButtonBuilder>
}

export default async function promoteMessage(client: Overtunes, player: KazagumoPlayer): Promise<Result | null> {
    const inviteMessage = await client.cache.get(`promoteMessage:${player.guildId}`)
    const chance = Math.random() < 0.2

    const messages = [
        {
            embed: new EmbedBuilder()
                .setColor(client.guilds.cache.get(player.guildId)?.members.me?.displayHexColor!)
                .setAuthor({ iconURL: client.user?.displayAvatarURL(), name: "Great news!" })
                .setDescription("Overtunes has just released 2 free bots to use!, **now you can have 3 Overtunes Bots on your server**, quickly invite them now, and listen to unlimited music!\n\n**You can invite them with just 3 clicks**, using the button below."),
            component: inviteComponent
        },
        {
            embed: new EmbedBuilder()
                .setColor(client.guilds.cache.get(player.guildId)?.members.me?.displayHexColor!)
                .setAuthor({ iconURL: client.user?.displayAvatarURL(), name: "We need your help!" })
                .setDescription("Overtunes has been running for 3 years, its was a great journey, but we need your help to keep it running, **you can donate to us** to keep the bot running, we will appreciate it a lot!"),
            component: kofiComponent
        },
        {
            embed: new EmbedBuilder()
                .setColor(client.guilds.cache.get(player.guildId)?.members.me?.displayHexColor!)
                .setAuthor({ iconURL: client.user?.displayAvatarURL(), name: "Great news!" })
                .setDescription("Overtunes now fully free to use, **you can now use all premium features for free**, feel free to donate to us to keep the bot running, we will appreciate it a lot!"),
            component: kofiComponent
        }

    ] as Result[]

    if (chance && !inviteMessage) {
        client.cache.setex(`promoteMessage:${player.guildId}`, 60 * 10, "true")

        const message = messages[Math.floor(Math.random() * messages.length)]
        message.embed.setFooter({
            text: "The chance of this message being sent is only 20%, you are lucky!",
        })

        return message
    }

    return null
}