import { KazagumoTrack } from "kazagumo";
import { Track } from "shoukaku";

export function convertKazagumoTrackToTrack(track: KazagumoTrack | Track): Track {
    if ((track as Track).info) return track as Track;
    track = track as KazagumoTrack;
    return {
        encoded: track.track,
        info: {
            isSeekable: track.isSeekable,
            isStream: track.isStream,
            title: track.title,
            uri: track.uri,
            identifier: track.identifier,
            sourceName: track.sourceName,
            author: track.author ?? '',
            length: track.length ?? 0,
            position: track.position ?? 0,
        },
        requester: track.requester,
        pluginInfo: undefined
    };
}