import { KazagumoQueue, KazagumoTrack } from "kazagumo";
import { KazagumoPlayerExtend } from "./kazagumoPlayer";

class KazagumoQueueExtend extends KazagumoQueue {
    player: KazagumoPlayerExtend;

    constructor(
        kazagumoPlayer: KazagumoPlayerExtend
    ) {
        super(kazagumoPlayer);

        this.player = kazagumoPlayer;
    }

    override add(track: KazagumoTrack | KazagumoTrack[]): KazagumoQueue {
        if (!Array.isArray(track)) track = [track];

        if (!this.current) {
            if (Array.isArray(track)) this.current = track.shift();
            else {
                this.current = track;
                return this;
            }
        }

        if (Array.isArray(track)) for (const t of track) {
            this.push(t);
        }
        else this.push(track);
        this.player.manager.cache.set(`queue:${this.player.opt.guildId}`, JSON.stringify(this));
        console.log(this);
        return this;
    }
}

export { KazagumoQueueExtend }