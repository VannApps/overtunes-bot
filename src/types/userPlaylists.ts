export type TUserPlaylist = {
    id: string;
    name: string;

    songs: TSong[]
}

type TSong = {
    track?: string
    info: TSongInfo
}

type TSongInfo = {
    isSeekable: boolean
    isStream: boolean
    title: string
    uri: string
    identifier: string
    sourceName: string
    author?: string
    length: number
}