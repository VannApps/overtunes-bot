import { Precondition, PreconditionOptions, Result, UserError } from '@sapphire/framework';
import type { ChatInputCommandInteraction } from 'discord.js';
import { ApplyOptions } from "@sapphire/decorators";

@ApplyOptions<PreconditionOptions>({
    name: "DJOnly"
})

export class VoicePrecondition extends Precondition {
    #message = "You need Role named **DJ** or **MANAGE_CHANNELS** permissions to use this commands, Being **ALONE** with the bot also works"

    public override async chatInputRun(interaction: ChatInputCommandInteraction<"cached">): Promise<Result<unknown, UserError>> {
        const isDjOnly = (await this.container.client.guildSetting(interaction.guild.id)).DJMode

        if (!isDjOnly) return this.ok();

        if (interaction.member?.voice?.channel && !interaction.member?.permissions.has('ManageChannels') && !interaction.member?.roles?.cache.some(role => role.name === 'DJ') && (interaction.member?.voice?.channel?.members.filter(m => !m.user.bot)?.size! > 1)) return this.error({ message: this.#message });

        return this.ok()
    }
}

declare module '@sapphire/framework' {
    interface Preconditions {
        DJOnly: never;
    }
}
