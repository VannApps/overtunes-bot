import { ApplyOptions } from '@sapphire/decorators';
import { Command, CommandOptions } from '@sapphire/framework';
import { Client, EmbedBuilder } from 'discord.js';
import prettyMilliseconds from '../../lib/prettyMillisecond';

@ApplyOptions<CommandOptions>({
    name: "shard",
    description: 'Get info about my shard',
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

        const shard = await this.container.client.shard?.broadcastEval((client: Client) => [client.shard?.ids, client.ws.status, client.ws.ping, client.guilds.cache.size, client.uptime, process.memoryUsage().heapUsed / 1024 / 1024])

        const embed = new EmbedBuilder()
            .setTitle(`Total Shards (${this.container.client.shard?.count})`)
            .setColor(interaction.guild?.members.me?.displayHexColor!)
            .setTimestamp()
            .setDescription(shard?.map((userData) =>
            (
                `\`\`\`
Shard        : ${userData[0]}
Status       : ${this.getStatus(userData[1] as number)}
Ping         : ${userData[2]}ms
Guilds       : ${userData[3]}
Uptime       : ${userData[4] ? prettyMilliseconds(userData[4] as number) : "Just online"}
Memory Usage : ${(userData[5] as number).toFixed(2)} Mb
\`\`\``
            )).join("\n") as string)

        interaction.followUp({ embeds: [embed] });
    }

    private getStatus(status: number) {
        switch (status) {
            case 0:
                return "READY";
            case 1:
                return "CONNECTING";
            case 2:
                return "RECONNECTING";
            case 3:
                return "IDLE";
            case 4:
                return "NEARLY";
            case 5:
                return "DISCONNECTED";
            case 6:
                return "WAITING_FOR_GUILDS";
            case 7:
                return "IDENTIFYING";
            case 8:
                return "RESUMING";
            default:
                return ""
        }
    }
}