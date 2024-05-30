require('dotenv').config()
import { ShardingManager } from "discord.js";
import { join } from "path";
import { dev, discordToken } from "#config/env";

new ShardingManager(join(__dirname, "structures", "bot.js"), {
    token: discordToken,
    totalShards: dev ? 2 : "auto",
    respawn: true,
    mode: "process"
}).spawn().catch((error: Error) => console.error(`❌ Something error when spawning Shard: ${JSON.stringify(error, null, 2)}`));