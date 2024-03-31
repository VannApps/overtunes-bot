import { playerData } from "#typings/playerData";
import { ApplyOptions } from "@sapphire/decorators";
import { Listener, ListenerOptions, container } from "@sapphire/framework";
import { Message, TextBasedChannel, VoiceBasedChannel } from "discord.js";
import { KazagumoPlayerOptions, KazagumoTrack } from "kazagumo";
import { Track } from "shoukaku";

interface TOldPlayer {
    queue: Track[];
    previous: Track[];
    player: KazagumoPlayerOptions;
    current: Track;
    playerData: { position: number, data: { name: string; value: any }[] };
}

@ApplyOptions<ListenerOptions>({
    emitter: container.client.manager.shoukaku,
    event: "ready"
})

export class lavalinkEvent extends Listener {
    public async run(name: string) {
        this.container.logger.info(`🎵 Lavalink ${name} ready`)

        const players = await this.container.client.cache.keys("*")

        const action = players.map(async (guildId) => {
            const unparsedOldPlayer = await this.container.client.cache.hgetall(guildId);
            const oldPlayer = Object.entries(unparsedOldPlayer).map(([key, value]) => ({ [key]: JSON.parse(value) })).reduce((a, b) => ({ ...a, ...b }), {}) as TOldPlayer;

            await this.container.client.cache.hset(guildId, {
                creating: "true"
            })

            if (!this.container.client.guilds.cache.get(oldPlayer.player.guildId)) return;

            const channel = this.container.client.channels.cache.get(oldPlayer.player.voiceId) as VoiceBasedChannel;
            const stayInChannel = (await this.container.client.guildSetting(oldPlayer.player.guildId)).stayInChannel;

            if (channel.members.filter(user => !user.user.bot).size === 0 && !stayInChannel) return;

            const player = await this.container.client.manager.createPlayer({
                guildId: oldPlayer.player.guildId,
                voiceId: oldPlayer.player.voiceId,
                textId: oldPlayer.player.textId,
                deaf: oldPlayer.player.deaf,
                volume: oldPlayer.player.volume,
                shardId: this.container.client.shard?.ids[0],
            })

            try {
                if (oldPlayer.current) {
                    player.queue.add(new KazagumoTrack(oldPlayer.current, oldPlayer.current.requester))
                }
            } catch {
                undefined
            }

            try {
                if (oldPlayer.queue.length) {
                    player.queue.add(oldPlayer.queue.map((track: Track) => (new KazagumoTrack(track, track.requester))))
                }
            } catch {
                undefined
            }

            this.container.logger.info(`🎧 ${this.container.client.guilds.cache.get(oldPlayer.player.guildId)?.name}'s player reconnected`)
            await this.container.client.cache.hdel(guildId, "creating");

            oldPlayer.playerData.data.forEach((val) => {
                player.data.set(val.name, val.value);
            })

            if (player.data.get(playerData.lastMessage)) {
                const message: Message = player.data.get(playerData.lastMessage);

                const channel = this.container.client.channels.cache.get(message.channelId) as TextBasedChannel;

                const lastMessage = await channel.messages.fetch(message.id).catch(() => null);

                if (lastMessage && lastMessage.deletable) {
                    lastMessage.delete();
                }
            }

            if (player.queue.current && !player.playing && !player.paused) {
                player.play(undefined, { noReplace: true }).then(current => {
                    current.seek(oldPlayer.playerData.position);
                })
            };
        })

        Promise.all(action)
    }
}