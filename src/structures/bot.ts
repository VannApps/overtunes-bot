require('dotenv').config()
import Overtunes from "./overtunes";

new Overtunes().login(process.env.DISCORD_TOKEN)