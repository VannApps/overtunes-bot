enum language {
    "en"
}

export type TGuildSetting = {
    stayInChannel: boolean
    DJMode: boolean
    announceWhenPlay: boolean
    volume: number
    language: language
    premium: boolean
}