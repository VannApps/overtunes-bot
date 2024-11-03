import { Precondition, PreconditionOptions, Result, UserError } from '@sapphire/framework';
import type { ChatInputCommandInteraction } from 'discord.js';
import { ApplyOptions } from "@sapphire/decorators";
import { Api } from "@top-gg/sdk";
import { topGGToken } from '#config/env';
import { config } from '#lib/constants';
import { envParseArray } from '@skyra/env-utilities';
import { tierRank } from '#typings/guildSetting';

const OWNERS = envParseArray('OWNERS');

@ApplyOptions<PreconditionOptions>({
    name: "VoteRequired",
    enabled: false
})

export class PremCommandCondition extends Precondition {
    #message = `This commands is for premium user, but you can still use it by voting for Overtunes, [Click here to vote](${config["vote_link"]})`

    public override chatInputRun(interaction: ChatInputCommandInteraction<"cached">): Promise<Result<unknown, UserError>> {
        return this.shouldRun(interaction)
    }

    private async shouldRun(interaction: ChatInputCommandInteraction<"cached">) {
        const guildSetting = await this.container.client.guildSetting(interaction.guildId as string);
        const tier = guildSetting.subscription ? guildSetting.subscription.premiumTier : "FREE";

        if (tierRank[tier as keyof typeof tierRank] >= tierRank["SILVER"]) {
            return this.ok();
        }

        const api = new Api(topGGToken as string);
        const voted = await api.hasVoted(interaction.user.id);

        if (OWNERS.includes(interaction.user.id)) {
            return this.ok();
        }

        if (voted) {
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
        VoteRequired: never;
    }
}
