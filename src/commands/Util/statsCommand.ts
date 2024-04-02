import { ApplyOptions } from '@sapphire/decorators';
import { Command, CommandOptions } from '@sapphire/framework';
import { EmbedBuilder } from 'discord.js';
import prettyMilliseconds from '#lib/prettyMillisecond';
import { fetch } from '@sapphire/fetch';
const config = require("../../../config.json");

@ApplyOptions<CommandOptions>({
    name: "stats",
    description: 'Get info about me and my stats',
})

export class UserCommand extends Command {
    public override registerApplicationCommands(registry: Command.Registry) {
        registry.registerChatInputCommand({
            name: this.name,
            description: this.description
        });
    }

    public override async chatInputRun(interaction: Command.ChatInputCommandInteraction) {
        await interaction.deferReply();

        const memUsage = await this.container.client.shard?.broadcastEval(() => process.memoryUsage().heapUsed / 1024 / 1024) ?? [process.memoryUsage().heapUsed / 1024 / 1024];
        const version = await this.getLatestVersionRelease();

        let embed = new EmbedBuilder()
            .setAuthor({ name: this.container.client.user?.username as string, iconURL: undefined, url: config["invite_link"] })
            .setColor(interaction.guild?.members.me?.displayHexColor!)
            .setTimestamp(new Date(version.published_at))
            .setFooter({ text: `${this.container.client.user?.displayName} last updated on` })
            .setDescription(`\`\`\`fix\n
Uptime          : ${prettyMilliseconds(this.container.client.uptime!)}
Total Members   : ${this.container.client.guilds.cache.reduce((a, g) => a + g.memberCount, 0)} Members
Total Guilds    : ${this.container.client.guilds.cache.size} Guilds
Total Channels  : ${this.container.client.channels.cache.size} Channels
Current Shard   : ${this.container.client.shard?.ids[0]}
Memory Usage    : ${memUsage.reduce((a, b) => a + b, 0).toFixed(2)} Mb\`\`\`
Current Bot Version : \`${version.tag_name}\`
`)

        return interaction.followUp({ embeds: [embed] });
    }

    private async getLatestVersionRelease() {
        const res = await fetch("https://api.github.com/repos/VannApps/overtunes-bot/releases/latest", {
            headers: {
                "Authorization": `Bearer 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`,
                "Accept": "application/vnd.github+json",
                "X-GitHub-Api-Version": "2022-11-28"
            }
        }) as { tag_name: string; published_at: string };

        return res;
    }
}