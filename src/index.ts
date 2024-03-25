require('dotenv').config()
import { Shard, ShardingManager } from "discord.js";
import { join } from "path";
import { dev, discordToken } from "#config/env";
import { LogLevel, Logger } from "@sapphire/framework";

const shardClient = new ShardingManager(join(__dirname, "structures", "bot.js"), {
    token: discordToken,
    totalShards: "auto",
    respawn: true,
    mode: "worker"
})

const log = new Logger(dev ? LogLevel.Debug : LogLevel.Info)

shardClient.on("shardCreate", (shard: Shard) => {
    log.info(`🏡 Cluster spawned: ${shard.id}`);
})

shardClient.spawn().catch((error: Error) => log.fatal(`❌ Something error when spawning Shard: ${error.message}`));