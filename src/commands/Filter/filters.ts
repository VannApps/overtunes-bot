import { ApplyOptions } from "@sapphire/decorators";
import { Command } from "@sapphire/framework";
import { Subcommand, SubcommandOptions } from "@sapphire/plugin-subcommands";
import { EmbedBuilder } from "discord.js";
import { playerFiters } from "../../types/playerFIlters";

@ApplyOptions<SubcommandOptions>({
    name: "filter",
    requiredClientPermissions: ["Connect", "Speak", "RequestToSpeak", "Speak"],
    preconditions: ["SameVoice", "InVoice", "HavePlayer", "DJOnly", "PremCommand"],
    subcommands: [
        { name: 'karaoke', chatInputRun: 'chatInputKaraoke' },
        { name: 'nightcore', chatInputRun: 'chatInputNightcore' },
        { name: 'lowpass', chatInputRun: 'chatInputLowpass' },
        { name: 'rotation', chatInputRun: 'chatInputRotation' },
        { name: 'vaporwave', chatInputRun: 'chatInputVaporwave' },
        { name: 'daycore', chatInputRun: 'chatInputDaycore' },
        { name: 'pop', chatInputRun: 'chatInputPop' },
    ]
})

export class FilterCommand extends Subcommand {
    public override registerApplicationCommands(registry: Command.Registry) {
        registry.registerChatInputCommand((builder) =>
            builder
                .setName("filter")
                .setDescription("Filter command")
                .addSubcommand((command) =>
                    command
                        .setName("karaoke")
                        .setDescription("Toggle karaoke mode")
                )
                .addSubcommand((command) =>
                    command
                        .setName("nightcore")
                        .setDescription("Toggle nightcore mode")
                )
                .addSubcommand((command) =>
                    command
                        .setName("lowpass")
                        .setDescription("Toggle lowpass mode")
                )
                .addSubcommand((command) =>
                    command
                        .setName("rotation")
                        .setDescription("Toggle rotation mode")
                )
                .addSubcommand((command) =>
                    command
                        .setName("vaporwave")
                        .setDescription("Toggle vaporwave mode")
                )
                .addSubcommand((command) =>
                    command
                        .setName("daycore")
                        .setDescription("Toggle daycore mode")
                )
                .addSubcommand((command) =>
                    command
                        .setName("pop")
                        .setDescription("Toggle pop mode")
                )
        );
    }

    public async chatInputKaraoke(interaction: Subcommand.ChatInputCommandInteraction<"cached">) {
        await interaction.deferReply()
        let player = this.container.client.manager.getPlayer(interaction.guild?.id)

        if (!player?.data.get(playerFiters.karaoke)) {
            player?.shoukaku.setKaraoke({ level: 1, monoLevel: 1, filterBand: 220, filterWidth: 100 })
        } else {
            player?.shoukaku.setKaraoke({ level: 0, monoLevel: 0, filterBand: 0, filterWidth: 0 })
        }

        player?.data.set(playerFiters.karaoke, !player?.data.get(playerFiters.karaoke))

        interaction.followUp({
            embeds: [new EmbedBuilder()
                .setDescription(`Karaoke mode ${player?.data.get(playerFiters.karaoke) ? "enabled" : "disabled"}`)
                .setColor(interaction.guild?.members.me?.displayHexColor!)
            ]
        })
    }

    public async chatInputNightcore(interaction: Subcommand.ChatInputCommandInteraction<"cached">) {
        await interaction.deferReply()
        let player = this.container.client.manager.getPlayer(interaction.guild?.id!)

        if (!player?.data.get(playerFiters.nightcore)) {
            player?.shoukaku.setTimescale({ speed: 1.289999523162842, pitch: 1.289999523162842, rate: 0.9365999523162842 })
        } else {
            player?.shoukaku.setTimescale({ speed: 0, pitch: 0, rate: 0 })
        }

        player?.data.set(playerFiters.nightcore, !player?.data.get(playerFiters.nightcore))

        interaction.followUp({
            embeds: [new EmbedBuilder()
                .setDescription(`Nightcore mode ${player?.data.get(playerFiters.nightcore) ? "enabled" : "disabled"}`)
                .setColor(interaction.guild?.members.me?.displayHexColor!)
            ]
        })
    }

    public async chatInputLowpass(interaction: Subcommand.ChatInputCommandInteraction<"cached">) {
        await interaction.deferReply()
        let player = this.container.client.manager.getPlayer(interaction.guild?.id!)

        if (!player?.data.get(playerFiters.lowpass)) {
            player?.shoukaku.setLowPass({ smoothing: 20 })
        } else {
            player?.shoukaku.setLowPass({ smoothing: 0 })
        }

        player?.data.set(playerFiters.lowpass, !player?.data.get(playerFiters.lowpass))

        interaction.followUp({
            embeds: [new EmbedBuilder()
                .setDescription(`Lowpass mode ${player?.data.get(playerFiters.lowpass) ? "enabled" : "disabled"}`)
                .setColor(interaction.guild?.members.me?.displayHexColor!)
            ]
        })
    }

    public async chatInputRotation(interaction: Subcommand.ChatInputCommandInteraction<"cached">) {
        await interaction.deferReply()
        let player = this.container.client.manager.getPlayer(interaction.guild?.id!)

        if (!player?.data.get(playerFiters.rotation)) {
            player?.shoukaku.setRotation({ rotationHz: 0.2 })
        } else {
            player?.shoukaku.setRotation({ rotationHz: 0 })
        }

        player?.data.set(playerFiters.rotation, !player?.data.get(playerFiters.rotation))

        interaction.followUp({
            embeds: [new EmbedBuilder()
                .setDescription(`Rotation mode ${player?.data.get(playerFiters.rotation) ? "enabled" : "disabled"}`)
                .setColor(interaction.guild?.members.me?.displayHexColor!)
            ]
        })
    }

    public async chatInputVaporwave(interaction: Subcommand.ChatInputCommandInteraction<"cached">) {
        await interaction.deferReply()
        let player = this.container.client.manager.getPlayer(interaction.guild?.id!)

        if (!player?.data.get(playerFiters.vaporwave)) {
            player?.shoukaku.setTimescale({ speed: 0.8500000238418579, pitch: 0.800000011920929, rate: 1 })
        } else {
            player?.shoukaku.setTimescale({ speed: 0, pitch: 0, rate: 0 })
        }

        player?.data.set(playerFiters.vaporwave, !player?.data.get(playerFiters.vaporwave))

        interaction.followUp({
            embeds: [new EmbedBuilder()
                .setDescription(`Vaporwave mode ${player?.data.get(playerFiters.vaporwave) ? "enabled" : "disabled"}`)
                .setColor(interaction.guild?.members.me?.displayHexColor!)
            ]
        })
    }

    public async chatInputDaycore(interaction: Subcommand.ChatInputCommandInteraction<"cached">) {
        await interaction.deferReply()
        let player = this.container.client.manager.getPlayer(interaction.guild?.id!)

        if (!player?.data.get(playerFiters.daycore)) {
            player?.shoukaku.setTimescale({ speed: 1, rate: 1, pitch: 0.9 })
        } else {
            player?.shoukaku.setTimescale({ speed: 0, pitch: 0, rate: 0 })
        }

        player?.data.set(playerFiters.daycore, !player?.data.get(playerFiters.daycore))

        interaction.followUp({
            embeds: [new EmbedBuilder()
                .setDescription(`Daycore mode ${player?.data.get(playerFiters.daycore) ? "enabled" : "disabled"}`)
                .setColor(interaction.guild?.members.me?.displayHexColor!)
            ]
        })
    }

    public async chatInputPop(interaction: Subcommand.ChatInputCommandInteraction<"cached">) {
        await interaction.deferReply()
        let player = this.container.client.manager.getPlayer(interaction.guild?.id!)

        if (!player?.data.get(playerFiters.pop)) {
            player?.shoukaku.setEqualizer([
                { band: 0, gain: 0.65 },
                { band: 1, gain: 0.45 },
                { band: 2, gain: -0.45 },
                { band: 3, gain: -0.65 },
                { band: 4, gain: -0.35 },
                { band: 5, gain: 0.45 },
                { band: 6, gain: 0.55 },
                { band: 7, gain: 0.6 },
                { band: 8, gain: 0.6 },
                { band: 9, gain: 0.6 },
                { band: 10, gain: 0 },
                { band: 11, gain: 0 },
                { band: 12, gain: 0 },
                { band: 13, gain: 0 },
            ])
        } else {
            player?.shoukaku.setEqualizer([])
        }

        player?.data.set(playerFiters.pop, !player?.data.get(playerFiters.pop))

        interaction.followUp({
            embeds: [new EmbedBuilder()
                .setDescription(`Pop mode ${player?.data.get(playerFiters.pop) ? "enabled" : "disabled"}`)
                .setColor(interaction.guild?.members.me?.displayHexColor!)
            ]
        })
    }
}