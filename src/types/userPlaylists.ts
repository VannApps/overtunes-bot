export type TUserPlaylist = {
    id: string;
    name: string;

    songs: TSong[]
}

export type TSong = {
    playlistId: string
    track?: string
    info: TSongInfo
}

export type TSongInfo = {
    isSeekable: boolean
    isStream: boolean
    title: string
    uri: string
    identifier: string
    sourceName: string
    author?: string
    length: number
}