import { ApplyOptions } from '@sapphire/decorators';
import { Listener, ListenerOptions, Events } from '@sapphire/framework';
@ApplyOptions<ListenerOptions>({
    once: true,
    event: Events.ShardReady
})

export class shardEvent extends Listener {
    public override async run(id: number) {
        if (id == 0) {
            await this.container.server.connect()
        }

        this.container.logger.info(`🏡 Shard ${id} is ready!`)
    }
}
