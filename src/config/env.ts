import "dotenv/config";

export const dev = process.env.NODE_ENV !== "production";

export const discordToken = process.env.DISCORD_TOKEN;
if (!discordToken) throw new Error("DISCORD_TOKEN is not provided");

export const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("DATABASE_URL is not provided");

export const topGGToken = process.env.TOPGG_TOKEN;
if (!topGGToken) throw new Error("TOPGG_TOKEN is not provided");

export const redisUrl = process.env.REDIS_URL;
if (!redisUrl) throw new Error("REDIS_URL is not provided");

export const apiBaseUrl = process.env.API_BASE_URL;
if (!apiBaseUrl) throw new Error("API_BASE_URL is not provided");

export const apiAuth = process.env.API_AUTH;
if (!apiAuth) throw new Error("API_AUTH is not provided");