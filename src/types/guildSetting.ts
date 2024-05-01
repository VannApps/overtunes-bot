enum language {
    "en"
}

export type TGuildSetting = {
    stayInChannel: boolean
    DJMode: boolean
    announceWhenPlay: boolean
    volume: number
    language: language
    subscription?: {
        premiumTier: string
    }
}

export const tierRank = {
    "FREE": 0,
    "SILVER": 1,
    "GOLD": 2,
    "DIAMOND": 3
}