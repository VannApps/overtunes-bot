import { Precondition, PreconditionOptions } from '@sapphire/framework';
import type { ChatInputCommandInteraction } from 'discord.js';
import { ApplyOptions } from "@sapphire/decorators";

@ApplyOptions<PreconditionOptions>({
    name: "HaveQueue"
})

export class VoicePrecondition extends Precondition {
    #message = "There is no music playing"

    public override chatInputRun(interaction: ChatInputCommandInteraction<"cached">) {
        return this.shouldRun(interaction)
    }

    private shouldRun(interaction: ChatInputCommandInteraction<"cached">) {
        if (this.container.client.manager.getPlayer(interaction.guildId)?.queue.current) return this.ok();
        return this.error({ message: this.#message });
    }
}

declare module '@sapphire/framework' {
    interface Preconditions {
        HaveQueue: never;
    }
}
