import { Events, KazagumoQueue, KazagumoTrack } from "kazagumo";
import { KazagumoPlayerExtend } from "./kazagumoPlayer";

class KazagumoQueueExtend extends KazagumoQueue {
    player: KazagumoPlayerExtend;

    constructor(
        kazagumoPlayer: KazagumoPlayerExtend
    ) {
        super(kazagumoPlayer);

        this.player = kazagumoPlayer;
    }

    public override add(track: KazagumoTrack | KazagumoTrack[]): KazagumoQueue {
        super.add(track);
        this.emitQueueUpdate();
        return this;
    }

    public override remove(position: number): KazagumoQueue {
        super.remove(position);
        this.emitQueueUpdate();
        return this;
    }

    public override shuffle(): KazagumoQueue {
        super.shuffle();
        this.emitQueueUpdate();
        return this;
    }

    public override clear(): KazagumoQueue {
        super.clear();
        this.emitQueueUpdate();
        return this;
    }

    private emitQueueUpdate() {
        this.player.manager.emit(Events.QueueUpdate, this.player, this);
    }
}

export { KazagumoQueueExtend }