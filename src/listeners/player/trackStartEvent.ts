import { ApplyOptions } from "@sapphire/decorators";
import { Listener, ListenerOptions, container } from "@sapphire/framework";
import { EmbedBuilder, TextBasedChannel } from "discord.js";
import { KazagumoPlayer, KazagumoTrack } from "kazagumo";

@ApplyOptions<ListenerOptions>({
    emitter: container.client.manager,
    event: "playerStart"
})

export class trackEvent extends Listener {
    public async run(player: KazagumoPlayer, track: KazagumoTrack) {
        const channel = this.container.client.channels.cache.get(player.textId) as TextBasedChannel

        channel.send({
            embeds: [
                new EmbedBuilder()
                    .setTitle(`${track.isStream ? "[LIVE]" : ""} Now playing`)
                    .setColor(this.container.client.guilds.cache.get(player.guildId)?.members.me?.displayHexColor!)
                    .setDescription(`${track.title} [<@${track.requester}>]`)
                    .setTimestamp()
            ]
        }).then(x => player.data.set("lastMessage", x));
    }
}