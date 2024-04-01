import { ApplyOptions } from "@sapphire/decorators";
import { Listener, ListenerOptions, container } from "@sapphire/framework";
import { EmbedBuilder, TextBasedChannel, userMention } from "discord.js";
import { Events, KazagumoPlayer, KazagumoTrack } from "kazagumo";
import { playerData } from "#typings/playerData";
import { formatTitle } from "#lib/formatTitle";

@ApplyOptions<ListenerOptions>({
    emitter: container.client.manager,
    event: Events.PlayerStart
})

export class trackEvent extends Listener {
    public async run(player: KazagumoPlayer, track: KazagumoTrack) {
        const textChannel = this.container.client.channels.cache.get(player.textId!) as TextBasedChannel

        const sendMessage = (await this.container.client.guildSetting(player.guildId)).announceWhenPlay

        if (track.sourceName === "spotify") {
            fetch("https://grovies-api.sam-worlds.my.id/contribute", {
                method: "POST",
                headers: {
                    Authorization: "Bearer b1c6d2df76a70b788d260089d8ac5e97",
                    "content-type": "application/json"
                },
                body: JSON.stringify({
                    trackId: track.identifier,
                    source: track.sourceName
                })
            }).catch(() => undefined);
        }

        if (!sendMessage) return;

        textChannel.send({
            embeds: [
                new EmbedBuilder()
                    .setTitle(`${track.isStream ? "[LIVE]" : ""} Now playing`)
                    .setColor(this.container.client.guilds.cache.get(player.guildId)?.members.me?.displayHexColor!)
                    .setDescription(`${formatTitle(track.title)} [${userMention(track.requester as string)}]`)
                    .setTimestamp()
            ]
        }).then(x => player.data.set(playerData.lastMessage, x)).catch(() => null);
    }
}