import { User } from "discord.js";
import { RawTrack } from "kazagumo";
import { Band, ChannelMixSettings, DistortionSettings, FreqSettings, KaraokeSettings, LowPassSettings, RotationSettings, TimescaleSettings } from "shoukaku";

declare module 'kazagumo' {
    interface RawTrack {
        requester: User;
    }
}

export type playerCache = {
    guildId: string,
    voiceId: string,
    textId: string,
    queue: RawTrack[] | null,
    data: { name: string; value: any; }[],
    filters: {
        volume: number,
        equalizer: Band[],
        karaoke: KaraokeSettings | null,
        timescale: TimescaleSettings | null,
        tremolo: FreqSettings | null,
        vibrato: FreqSettings | null,
        rotation: RotationSettings | null,
        distortion: DistortionSettings | null,
        channelMix: ChannelMixSettings | null,
        lowPass: LowPassSettings | null,
    },
    current: RawTrack | null | undefined,
    previous: RawTrack | null | undefined,
    currentLength: number | undefined
}

export type playerTrack = {
    info: {
        title: string;
        uri: string;
        identifier: string;
        sourceName: string;
        isSeekable: boolean;
        isStream: boolean;
        author?: string | undefined;
        length?: number | undefined;
        position?: number | undefined;
        thumbnail?: string | undefined;
    };
    track: string;
}