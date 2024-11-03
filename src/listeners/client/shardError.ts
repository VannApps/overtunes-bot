import { ApplyOptions } from '@sapphire/decorators';
import { Listener, ListenerOptions, Events } from '@sapphire/framework';
import { ErrorEvent } from 'ws';

@ApplyOptions<ListenerOptions>({
    once: true,
    event: Events.ShardError
})

export class shardEvent extends Listener {
    public override run(error: ErrorEvent, id: number) {
        this.container.logger.info(`❌ Something error when spawning Shard ${id}: ${error.message}`)
    }
}
