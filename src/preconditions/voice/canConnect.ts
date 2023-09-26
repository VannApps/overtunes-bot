import { Precondition, PreconditionOptions } from '@sapphire/framework';
import type { ChatInputCommandInteraction } from 'discord.js';
import { isStageChannel, isVoiceChannel } from "@sapphire/discord.js-utilities";
import { ApplyOptions } from "@sapphire/decorators";

@ApplyOptions<PreconditionOptions>({
    name: "CanConnect"
})

export class VoicePrecondition extends Precondition {
    #message = "I can't connect to your **Voice Channel**"

    public override chatInputRun(interaction: ChatInputCommandInteraction<"cached">) {
        return this.shouldRun(interaction)
    }

    private shouldRun(interaction: ChatInputCommandInteraction<"cached">) {
        if (interaction.guild?.members.me?.permissions.has("Administrator")) return this.ok();
        if (interaction.guild?.members.me?.voice.channel) return this.ok();
        if (interaction.member.voice.channel?.full && interaction.member.voice.channel.permissionsFor(this.container.client.user!)?.has("MoveMembers")) return this.ok();
        if (isStageChannel(interaction.member?.voice.channel) && !interaction.guild.members.me?.voice.channel && interaction.member?.voice.channel?.joinable) return this.ok();
        if (isVoiceChannel(interaction.member?.voice.channel) && !interaction.guild.members.me?.voice.channel && interaction.member?.voice.channel?.joinable && interaction.member?.voice.channel?.speakable) return this.ok();
        return this.error({ message: this.#message });
    }
}

declare module '@sapphire/framework' {
    interface Preconditions {
        CanConnect: never;
    }
}
