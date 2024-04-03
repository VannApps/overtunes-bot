import { ApplyOptions } from "@sapphire/decorators";
import { Listener, ListenerOptions, container } from "@sapphire/framework";
import { Events, KazagumoPlayer } from "kazagumo";
import { playerData } from "#typings/playerData";
import { EmbedBuilder, TextBasedChannel } from "discord.js";
import { errorHook } from "#lib/errorWebhook";
const config = require("../../../config.json");

@ApplyOptions<ListenerOptions>({
    emitter: container.client.manager,
    event: Events.PlayerEmpty
})

export class trackEvent extends Listener {
    public async run(player: KazagumoPlayer) {
        await this.container.client.cache.hdel(`player:${player.guildId}`, "current");

        if (player.data.get(playerData.lastMessage)) {
            player.data.get(playerData.lastMessage).delete().catch(() => null);
        }

        if (player.data.get("timeout")) clearTimeout(player.data.get("timeout"));

        const stayInChannel = (await this.container.client.guildSetting(player.guildId)).stayInChannel;

        if (player.data.get(playerData.autoPlay)) {
            const identifier = player.queue.previous[0].realUri?.match(/(?<=v=)[^&]+/) ? player.queue.previous[0].realUri?.match(/(?<=v=)[^&]+/)![0] : null

            if (!identifier) return;

            const requester = player.data.get(playerData.autoPlayRequester)
            const search = `https://www.youtube.com/watch?v=${identifier}&list=RD${identifier}`;
            let res = await player.search(search, {
                requester: requester
            });

            let sourceToPlay = res.tracks[Math.floor(Math.random() * res.tracks.length)]

            while (sourceToPlay.uri === player.queue.previous[0].uri || !sourceToPlay) {
                errorHook(false, `Autoplay: ${sourceToPlay.uri} is the same as the previous track ${player.queue.previous[0].uri}. Trying again...`)
                sourceToPlay = res.tracks[Math.floor(Math.random() * res.tracks.length)]
            }

            player.queue.add(sourceToPlay);
            if (!player.playing && !player.paused) player.play();
        }

        if (stayInChannel) return;

        player.data.set("timeout", setTimeout(() => {
            if (!player.queue.current) {
                const channel = this.container.client.channels.cache.get(player.textId!) as TextBasedChannel;

                channel.send({
                    embeds: [new EmbedBuilder()
                        .setDescription(`I left the voice channel because I was inactive for too long.If you are satisfied with our service, please vote for us by [clicking here](${config["vote_link"]})`)
                        .setColor(this.container.client.guilds.cache.get(player.guildId)?.members.me?.displayHexColor!)
                    ],
                }).catch(() => null)
                clearTimeout(player.data.get("timeout"))
                player.destroy()
            } else {
                if (player.data.get("timeout")) clearTimeout(player.data.get("timeout"));
            }
        }, 600000))
    }
}