import { KazagumoOptions, Plugins } from 'kazagumo';
import { SapphireClient } from '@sapphire/framework';

import Spotify from 'kazagumo-spotify';
import Apple from "kazagumo-apple";
import Deezer from "kazagumo-deezer";

export const plugins = (client: SapphireClient): KazagumoOptions['plugins'] => {
   return [
    new Spotify({
        clientId: '93f4dd8ea4d94be685591fa4c36e735c',
        clientSecret: '314b997a5f8f49abaadd14dcb0a8aabd',
        playlistPageLimit: 1,
        albumPageLimit: 1,
        searchLimit: 10,
        searchMarket: 'US',
    }),
    new Apple({
        countryCode: 'us',
    }),
    new Deezer(),
    new Plugins.PlayerMoved(client),
]
}