import { Listener, ListenerOptions } from "@sapphire/framework";
import { Guild } from "discord.js";
import { ApplyOptions } from "@sapphire/decorators";

@ApplyOptions<ListenerOptions>({
    event: "guildCreate"
})

export class guildCreateEvent extends Listener {
    public async run(_guild: Guild) {
    }
}