import { playerData } from "#typings/playerData";
import { ApplyOptions } from "@sapphire/decorators";
import { Listener, ListenerOptions, container } from "@sapphire/framework";
import { Message, TextBasedChannel, VoiceBasedChannel } from "discord.js";
import { KazagumoPlayerOptions, KazagumoTrack } from "kazagumo";
import { Track } from "shoukaku";

@ApplyOptions<ListenerOptions>({
    emitter: container.client.manager.shoukaku,
    event: "ready"
})

export class lavalinkEvent extends Listener {
    public async run(name: string) {
        this.container.logger.info(`🎵 Lavalink ${name} ready`)

        const players = await this.container.client.cache.keys("*")

        const action = players.map(async (guildId) => {
            await this.container.client.cache.hset(guildId, {
                creating: "true"
            })

            const oldPlayer: KazagumoPlayerOptions = JSON.parse(await this.container.client.cache.hget(guildId, "player") as string);

            if (!this.container.client.guilds.cache.get(oldPlayer.guildId)) return;

            const channel = this.container.client.channels.cache.get(oldPlayer.voiceId) as VoiceBasedChannel;
            const stayInChannel = (await this.container.client.guildSetting(oldPlayer.guildId)).stayInChannel;

            if (channel.members.filter(user => !user.user.bot).size === 0 && !stayInChannel) return;

            const player = await this.container.client.manager.createPlayer(oldPlayer)

            const oldPlayerCurrent: Track = JSON.parse(await this.container.client.cache.hget(guildId, "current") as string);

            if (oldPlayerCurrent) {
                player.queue.add(new KazagumoTrack(oldPlayerCurrent, oldPlayerCurrent.requester))
            }

            const oldPlayerData: { position: number, data: { name: string; value: any }[] } = JSON.parse(await this.container.client.cache.hget(guildId, "playerData") as string);

            oldPlayerData.data.forEach((val) => {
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

            const oldPlayerQueue = JSON.parse(await this.container.client.cache.hget(guildId, "queue") as string);

            if (oldPlayerQueue.length) {
                player.queue.add(oldPlayerQueue.map((track: Track) => (new KazagumoTrack(track, track.requester))))
            }

            if (player.queue.current && !player.playing && !player.paused) {
                player.play(undefined, { noReplace: true }).then(current => {
                    current.seek(oldPlayerData.position);
                })
            };

            this.container.logger.info(`🎧 ${this.container.client.guilds.cache.get(oldPlayer.guildId)?.name}'s player reconnected`)

            await this.container.client.cache.hdel(guildId, "creating");
        })

        Promise.all(action)
    }
}