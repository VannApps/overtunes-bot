import { ApplyOptions } from '@sapphire/decorators';
import { Listener, Store, ListenerOptions } from '@sapphire/framework';
import { blue, gray, green, magenta, magentaBright, white, yellow } from 'colorette';
import * as Sentry from '@sentry/node';
import { nodeProfilingIntegration } from "@sentry/profiling-node";

const dev = process.env.NODE_ENV !== 'production';

@ApplyOptions<ListenerOptions>({
    once: true,
    event: "ready"
})

export class readyEvent extends Listener {
    private readonly style = dev ? yellow : blue;

    public override run() {
        Sentry.init({
            dsn: "https://0b6e798fbe9197e32c4d3a654fcae625@o4506892318081024.ingest.us.sentry.io/4506892322209792",
            integrations: [
                nodeProfilingIntegration(),
            ],
            tracesSampleRate: 1.0,
            profilesSampleRate: 1.0,
        });

        this.printBanner();
        this.printStoreDebugInformation();

        process.on('unhandledRejection', error => { console.log(error) });
        process.on('uncaughtException', error => { console.log(error) }); //well this made for client not crashing when error 

        this.container.logger.info(`🥵 Logged in as ${this.container.client.user?.displayName}`)
        this.container.client.manager.shoukaku.on('error', (name, error) => console.error(`Lavalink ${name}: Error Caught,`, error))
    }

    private printBanner() {
        const success = green('+');

        const llc = dev ? magentaBright : white;
        const blc = dev ? magenta : blue;

        const line01 = llc('');
        const line02 = llc('');
        const line03 = llc('');

        // Offset Pad
        const pad = ' '.repeat(7);

        console.log(
            String.raw`
${line01} ${pad}${blc('1.0.0')}
${line02} ${pad}[${success}] Gateway
${line03}${dev ? ` ${pad}${blc('<')}${llc('/')}${blc('>')} ${llc('DEVELOPMENT MODE')}` : ''}
		`.trim()
        );
    }

    private printStoreDebugInformation() {
        const { client, logger } = this.container;
        const stores = [...client.stores.values()];
        const last = stores.pop()!;

        for (const store of stores) logger.info(this.styleStore(store, false));
        logger.info(this.styleStore(last, true));
    }

    private styleStore(store: Store<any>, last: boolean) {
        return gray(`${last ? '└─' : '├─'} Loaded ${this.style(store.size.toString().padEnd(3, ' '))} ${store.name}.`);
    }
}
