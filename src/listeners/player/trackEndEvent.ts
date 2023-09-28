import { ApplyOptions } from "@sapphire/decorators";
import { Listener, ListenerOptions, container } from "@sapphire/framework";
import { KazagumoPlayer } from "kazagumo";
import { playerData } from "../../types/playerData";

@ApplyOptions<ListenerOptions>({
    emitter: container.client.manager,
    event: "playerEnd"
})

export class trackEvent extends Listener {
    public async run(player: KazagumoPlayer) {
        if (player.data.get(playerData.lastMessage)) {
            player.data.get(playerData.lastMessage).delete();
        }

        if (player.data.get(playerData.autoPlay) === true) {
            const requester = player.data.get(playerData.autoPlayRequester)
            const search = `https://www.youtube.com/watch?v=${player.data.get(playerData.autoPlayIdentifier)}&list=RD${player.data.get(playerData.autoPlayIdentifier)}`;
            let res = await player.search(search, {
                requester: requester
            });

            player.queue.add(res.tracks[Math.floor(Math.random() * res.tracks.length)]);
            if (!player.playing && !player.paused) player.play();
        }
    }
}