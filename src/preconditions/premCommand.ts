import { Precondition, PreconditionOptions, Result, UserError } from '@sapphire/framework';
import type { ChatInputCommandInteraction } from 'discord.js';
import { ApplyOptions } from "@sapphire/decorators";
import { Api } from "@top-gg/sdk";
import { topGGToken } from '#config/env';
const config = require("../../config.json");

@ApplyOptions<PreconditionOptions>({
    name: "PremCommand"
})

export class PremCommandCondition extends Precondition {
    #message = `This command need you to vote before using this command, [Click here to vote](${config["vote_link"]})`

    public override async chatInputRun(interaction: ChatInputCommandInteraction<"cached">): Promise<Result<unknown, UserError>> {
        const api = new Api(topGGToken as string);
        const voted = await api.hasVoted(interaction.user.id)

        if (voted) {
            return this.ok();
        }

        return this.error({ message: this.#message });
    }
}

declare module '@sapphire/framework' {
    interface Preconditions {
        PremCommand: never;
    }
}
