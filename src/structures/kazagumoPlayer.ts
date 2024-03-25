import { KazagumoPlayerOptions, KazagumoPlayer } from 'kazagumo';
import { KazagumoExtend } from './kazagumo';
import { Player } from 'shoukaku';
import { KazagumoQueueExtend } from './kazagumoQueue';

class KazagumoPlayerExtend extends KazagumoPlayer {
    public manager: KazagumoExtend;
    public override queue: KazagumoQueueExtend;

    public constructor(
        kazagumo: KazagumoExtend,
        player: Player,
        options: KazagumoPlayerOptions,
        customData: unknown,
    ) {
        super(kazagumo, player, {
            ...options,
            extends: {
                queue: KazagumoQueueExtend
            }
        }, customData);

        this.manager = kazagumo;
        this.queue = new KazagumoQueueExtend(this);
    }
}

export { KazagumoPlayerExtend }