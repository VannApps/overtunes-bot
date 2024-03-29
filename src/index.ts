require('dotenv').config()
import { ShardingManager } from "discord.js";
import { join } from "path";
import { discordToken } from "#config/env";

new ShardingManager(join(__dirname, "structures", "bot.js"), {
    token: discordToken,
    totalShards: "auto",
    respawn: true,
    mode: "process"
}).spawn().catch((error: Error) => console.error(`❌ Something error when spawning Shard: ${error.message}`));