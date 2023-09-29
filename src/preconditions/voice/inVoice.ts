import { Precondition, PreconditionOptions } from '@sapphire/framework';
import type { ChatInputCommandInteraction } from 'discord.js';
import { ApplyOptions } from "@sapphire/decorators";

@ApplyOptions<PreconditionOptions>({
    name: "InVoice"
})

export class VoicePrecondition extends Precondition {
    #message = "You are not in the **Voice Channel**"

    public override chatInputRun(interaction: ChatInputCommandInteraction<"cached">) {
        return this.shouldRun(interaction)
    }

    private shouldRun(interaction: ChatInputCommandInteraction<"cached">) {
        if (!interaction.member?.voice.channel?.id || interaction.guild?.id) return this.ok();
        return this.error({ message: this.#message });
    }
}

declare module '@sapphire/framework' {
    interface Preconditions {
        InVoice: never;
    }
}
