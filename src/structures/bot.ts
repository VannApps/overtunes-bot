import { discordToken } from "@config/env";
import Overtunes from "./overtunes";

new Overtunes().login(discordToken)