import { codeBlock } from "@discordjs/builders";
import { ApplyOptions } from "@sapphire/decorators";
import { ApplicationCommandRegistry, ChatInputCommand, Command } from "@sapphire/framework";
import { ChatInputCommandInteraction } from "discord.js";
import exec from "child_process";

@ApplyOptions<ChatInputCommand.Options>({
    name: "execute",
    description: "Developer only commands",
    preconditions: ["OwnerOnly"],
})

export class ExecCommand extends Command {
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
                )),
            {
                guildIds: ["833915847562231808"]
            }
        );
    }

    public override async chatInputRun(interaction: ChatInputCommandInteraction<"cached">) {
        await interaction.deferReply();

        const code = interaction.options.getString("code");
        const haste = interaction.options.getBoolean("haste");

        if (haste) {
            try {
                const execute = (command: string) => {
                    exec.exec(command, async (_err, stdout, stderr) => {
                        if (stderr) return interaction.followUp({ content: codeBlock("js", stderr) })
                        // @ts-ignore
                        const { key } = await fetch("https://bin.hzmi.xyz/documents", {
                            method: "POST",
                            body: stdout,
                            headers: {
                                "Content-Type": "application/json"
                            }
                        }).then((res) => res.json());

                        return await interaction.followUp(`https://bin.hzmi.xyz/${key}`);
                    });
                }

                execute(code as string);
            } catch (err) {
                interaction.followUp({
                    content: codeBlock("js", err as string)
                });
            }
        } else {
            try {
                const execute = (command: string) => {
                    exec.exec(command, async (_err, stdout, stderr) => {
                        if (stderr) return interaction.followUp({ content: codeBlock("js", stderr) })

                        return await interaction.followUp({
                            content: codeBlock("js", stdout as string)
                        });
                    });
                }

                execute(code as string);
            } catch (err) {
                interaction.followUp({
                    content: codeBlock("js", err as string)
                });
            }
        }
    }
}