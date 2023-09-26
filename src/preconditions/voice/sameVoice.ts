import { Precondition, PreconditionOptions } from '@sapphire/framework';
import type { ChatInputCommandInteraction } from 'discord.js';
import { ApplyOptions } from "@sapphire/decorators";

@ApplyOptions<PreconditionOptions>({
    name: "SameVoice"
})

export class VoicePrecondition extends Precondition {
    #message = "You must be in the same channel as Me"

    public override chatInputRun(interaction: ChatInputCommandInteraction<"cached">) {
        return this.shouldRun(interaction)
    }

    private shouldRun(interaction: ChatInputCommandInteraction<"cached">) {
        if (!this.container.client.manager.getPlayer(interaction.guildId)) return this.ok();
        if (!interaction.guild.members.me?.voice.channelId) return this.ok();
        if (interaction.member.voice.channelId === interaction.guild.members.me.voice.channelId) return this.ok();

        return this.error({ message: this.#message })
    }
}

declare module '@sapphire/framework' {
    interface Preconditions {
        SameVoice: never;
    }
}
