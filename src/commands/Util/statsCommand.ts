import { ApplyOptions } from '@sapphire/decorators';
import { Command, CommandOptions } from '@sapphire/framework';
import { EmbedBuilder } from 'discord.js';
import prettyMilliseconds from '../../lib/prettyMillisecond';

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

        let embed = new EmbedBuilder()
            .setAuthor({ name: this.container.client.user?.username as string, iconURL: undefined, url: "https://top.gg/bot/873101608467185684/invite" })
            .setColor(interaction.guild?.members.me?.displayHexColor!)
            .setTimestamp(this.container.client.readyTimestamp)
            .setFooter({ text: "Last update" })
            .setDescription(`\`\`\`fix\n
Uptime          : ${prettyMilliseconds(this.container.client.uptime!)}
Total Members   : ${this.container.client.guilds.cache.reduce((a, g) => a + g.memberCount, 0)} Members
Total Guilds    : ${this.container.client.guilds.cache.size} Guilds
Total Channels  : ${this.container.client.channels.cache.size} Channels
Current Shard   : ${this.container.client.shard?.ids[0]}
Memory Usage    : ${memUsage.reduce((a, b) => a + b, 0).toFixed(2)} Mb\`\`\`
`)

        return interaction.followUp({ embeds: [embed] });
    }
}