import { ApplyOptions } from "@sapphire/decorators";
import { Listener, ListenerOptions, container } from "@sapphire/framework";
import { KazagumoTrack } from "kazagumo";

@ApplyOptions<ListenerOptions>({
    emitter: container.client.manager.shoukaku,
    event: "ready"
})

export class lavalinkEvent extends Listener {
    public async run(name: string) {
        this.container.logger.info(`🎵 Lavalink ${name} ready`)

        const players = await this.container.client.playerCache.getAll()

        const action = players.map(async (guildId) => {
            const oldPlayerData = await this.container.client.playerCache.get(guildId)

            if (!this.container.client.guilds.cache.get(oldPlayerData.guildId)) return;

            const player = await this.container.client.manager.createPlayer({
                guildId: oldPlayerData.guildId,
                textId: oldPlayerData.textId,
                voiceId: oldPlayerData.voiceId,
                shardId: this.container.client.shard?.ids[0],
                volume: (await this.container.client.guildSetting(oldPlayerData.guildId)).volume,
            })

            oldPlayerData.data.forEach((val) => {
                player.data.set(val.name, val.value);
            })

            if (oldPlayerData.current) {
                player.queue.add(new KazagumoTrack(oldPlayerData.current, oldPlayerData.current.requester))
            }

            if (oldPlayerData.queue?.length) {
                player.queue.add(oldPlayerData.queue.map(track => (new KazagumoTrack(track, track.requester))))
            }

            if (player.queue.current && !player.playing && !player.paused) {
                player.play(undefined, { noReplace: true }).then(current => {
                    current.seek(oldPlayerData.current?.info.position!);
                })
            };

            this.container.logger.info(`🎧 ${this.container.client.guilds.cache.get(oldPlayerData.guildId)?.name}'s player reconnected`)
        })

        Promise.all(action)
    }
}