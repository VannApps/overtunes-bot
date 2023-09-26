import { ApplyOptions } from "@sapphire/decorators";
import { Listener, ListenerOptions, container } from "@sapphire/framework";
import { Player } from "shoukaku";

@ApplyOptions<ListenerOptions>({
    emitter: container.client.manager.shoukaku,
    event: "disconnect"
})

export class lavalinkEvent extends Listener {
    public async run(name: string, players: any, moved: boolean) {
        if (moved) return;
        players.map((player: Player) => player.connection.disconnect())
        this.container.logger.warn(`❓ Lavalink ${name}: Disconnected`)
    }
}