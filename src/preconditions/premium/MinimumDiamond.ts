import { Precondition, PreconditionOptions, Result, UserError } from '@sapphire/framework';
import type { ChatInputCommandInteraction } from 'discord.js';
import { ApplyOptions } from "@sapphire/decorators";
import { config } from '#lib/constants';
import { tierRank } from '#typings/guildSetting';

@ApplyOptions<PreconditionOptions>({
    name: "MinDiamondTier",
    enabled: false
})

export class PremCommandCondition extends Precondition {
    #message = `This commands require minimum **Diamond** Tier, but you can still use it by voting for Overtunes, [Click here to vote](${config["vote_link"]})`

    public override chatInputRun(interaction: ChatInputCommandInteraction<"cached">): Promise<Result<unknown, UserError>> {
        return this.shouldRun(interaction)
    }

    private async shouldRun(interaction: ChatInputCommandInteraction<"cached">) {
        const guildSetting = await this.container.client.guildSetting(interaction.guildId as string);
        const tier = guildSetting.subscription ? guildSetting.subscription.premiumTier : "FREE";

        if (tierRank[tier as keyof typeof tierRank] >= tierRank["DIAMOND"]) {
            return this.ok();
        }

        return this.error({
            message: this.#message,
            context: { withVote: true }
        })
    }
}

declare module '@sapphire/framework' {
    interface Preconditions {
        MinDiamondTier: never;
    }
}
