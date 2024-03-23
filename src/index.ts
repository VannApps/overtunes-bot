require('dotenv').config()
import { Shard, ShardingManager } from "discord.js";
import { join } from "path";
import { discordToken } from "#config/env";

const shardClient = new ShardingManager(join(__dirname, "structures", "bot.js"), {
    token: discordToken,
    totalShards: "auto",
    respawn: true,
    mode: "worker"
})

shardClient.on("shardCreate", (shard: Shard) => {
    console.log(`🏡 Cluster spawned: ${shard.id}`);
})

shardClient.spawn().catch((error: Error) => console.log(`❌ Something error when spawning Shard: ${error.message}`));