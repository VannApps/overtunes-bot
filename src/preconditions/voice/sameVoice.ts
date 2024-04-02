import { Precondition, PreconditionOptions } from '@sapphire/framework';
import type { ChatInputCommandInteraction } from 'discord.js';
import { ApplyOptions } from "@sapphire/decorators";

@ApplyOptions<PreconditionOptions>({
    name: "SameVoice"
})

export class VoicePrecondition extends Precondition {
    #message = "Oops! You need to be in the same voice channel as me to use this command. feel free to add other Overtunes bot to your server!. \n\nOr you can listen in our Community Server with another Overtunes bot."

    public override chatInputRun(interaction: ChatInputCommandInteraction<"cached">) {
        return this.shouldRun(interaction)
    }

    private shouldRun(interaction: ChatInputCommandInteraction<"cached">) {
        if (!this.container.client.manager.getPlayer(interaction.guildId)) return this.ok();
        if (!interaction.guild.members.me?.voice.channelId) return this.ok();
        if (interaction.member.voice.channelId === interaction.guild.members.me.voice.channelId) return this.ok();

        return this.error({
            message: this.#message,
            context: { withInvite: true }
        })
    }
}

declare module '@sapphire/framework' {
    interface Preconditions {
        SameVoice: never;
    }
}
