import { codeBlock } from "@discordjs/builders";
import { ApplyOptions } from "@sapphire/decorators";
import { ApplicationCommandRegistry, ChatInputCommand, Command } from "@sapphire/framework";
import { ChatInputCommandInteraction } from "discord.js";
import util from "util";

@ApplyOptions<ChatInputCommand.Options>({
    name: "eval",
    description: "Developer only commands",
    preconditions: ["OwnerOnly"],
})

export class EvalCommand extends Command {
    public override registerApplicationCommands(registry: ApplicationCommandRegistry) {
        registry.registerChatInputCommand((builder) =>
            builder
                .setName(this.name)
                .setDescription(this.description)
                .addStringOption((opt) => (
                    opt
                        .setName("code")
                        .setDescription("The code to evaluate")
                        .setRequired(false)
                ))
                .addBooleanOption((opt) => (
                    opt
                        .setName("silent")
                        .setDescription("Whether to output the result")
                        .setRequired(false)
                ))
                .addBooleanOption((opt) => (
                    opt
                        .setName("haste")
                        .setDescription("Whether to post the result to hastebin")
                        .setRequired(false)
                ))
                .addBooleanOption((opt) => (
                    opt
                        .setName("async")
                        .setDescription("Whether to run the code asynchronously")
                        .setRequired(false)
                )),
            {
                guildIds: ["833915847562231808"]
            }
        );
    }

    public override async chatInputRun(interaction: ChatInputCommandInteraction<"cached">) {
        await interaction.deferReply();

        const code = interaction.options.getString("code");
        const silent = interaction.options.getBoolean("silent");
        const haste = interaction.options.getBoolean("haste");
        const async = interaction.options.getBoolean("async");

        if (haste) {
            try {
                let { evaled } = await this.parseEval(eval(code as string))
                if (typeof evaled !== "string") evaled = util.inspect(evaled);
                // @ts-ignore
                const { key } = await fetch("https://bin.hzmi.xyz/documents", {
                    method: "POST",
                    body: evaled,
                    headers: {
                        "Content-Type": "application/json"
                    }
                }).then((res) => res.json());

                await interaction.followUp(`https://bin.hzmi.xyz/${key}`);

            } catch (e) {
                await interaction.followUp({
                    content: codeBlock("js", e as string)
                });
            }
        } else if (async) {
            try {
                let { evaled } = await this.parseEval(eval(`(async() => {${code}})`))
                if (typeof evaled !== "string") evaled = util.inspect(evaled);
                // @ts-ignore
                const { key } = await fetch("https://bin.hzmi.xyz/documents", {
                    method: "POST",
                    body: evaled,
                    headers: {
                        "Content-Type": "application/json"
                    }
                }).then((res) => res.json());

                await interaction.followUp(`https://bin.hzmi.xyz/${key}`);

            } catch (e) {
                await interaction.followUp({
                    content: codeBlock("js", e as string)
                });
            }
        } else if (silent) {
            try {
                let { evaled } = await this.parseEval(eval(code as string))
                if (typeof evaled !== "string") evaled = util.inspect(evaled);

                await interaction.followUp(`Silent Eval`);
            } catch (e) {
                await interaction.followUp({
                    content: codeBlock("js", e as string)
                });
            }
        } else {
            try {
                let { evaled } = await this.parseEval(eval(code as string))
                if (typeof evaled !== "string") evaled = util.inspect(evaled);
                await interaction.followUp({
                    content: codeBlock("js", evaled)
                });
            } catch (e) {
                await interaction.followUp({
                    content: codeBlock("js", e as string)
                });
            }
        }
    }

    public parseType(input: any) {
        if (input instanceof Buffer) {
            let length = Math.round(input.length / 1024 / 1024);
            let ic = "MB";
            if (!length) {
                length = Math.round(input.length / 1024);
                ic = "KB";
            }
            if (!length) {
                length = Math.round(input.length);
                ic = "Bytes";
            }
            return `Buffer (${length} ${ic})`;
        }
        return input === null || input === undefined ? "Void" : input.constructor.name;
    }

    public async parseEval(input: any) {
        const isPromise =
            input instanceof Promise &&
            typeof input.then === "function" &&
            typeof input.catch === "function";
        if (isPromise) {
            input = await input;
            return {
                evaled: input,
                type: `Promise<${this.parseType(input)}>`
            };
        }
        return {
            evaled: input,
            type: this.parseType(input)
        };
    }
}