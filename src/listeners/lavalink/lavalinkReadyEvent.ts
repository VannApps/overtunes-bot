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
            const playerData = await this.container.client.playerCache.get(guildId)

            if (this.container.client.guilds.cache.get(playerData.guildId)) {
                const player = await this.container.client.manager.createPlayer({
                    guildId: playerData.guildId,
                    textId: playerData.textId,
                    voiceId: playerData.voiceId,
                    shardId: this.container.client.shard?.ids[0],
                    volume: (await this.container.client.guildSetting(playerData.guildId)).volume,
                })

                if (playerData.current) {
                    player.queue.add(new KazagumoTrack(playerData.current, playerData.current.requester))
                }

                if (playerData.queue?.length) {
                    player.queue.add(playerData.queue.map(track => (new KazagumoTrack(track, track.requester))))
                }

                if (player.queue.current && !player.playing && !player.paused) {
                    player.play(undefined, { noReplace: true });
                };

                this.container.logger.info(`🎧 ${this.container.client.guilds.cache.get(playerData.guildId)?.name}'s player reconnected`)
            }
        })

        Promise.all(action)
    }
}