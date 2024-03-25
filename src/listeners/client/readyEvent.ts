import { ApplyOptions } from '@sapphire/decorators';
import { Listener, Store, ListenerOptions } from '@sapphire/framework';
import { blue, gray, green, magenta, magentaBright, white, yellow } from 'colorette';
import { dev } from '#config/env';
import { WebhookClient } from 'discord.js';

const unhandledRejectionWebhook = {
    id: '1221893225082785863',
    token: 'bFBx2CX4kX0Zh3R9jUuZAAv29ekoNfuFtkBKy8yg1KTveoJyx8pM9-R-iLNU5oWWsDU8'
}
const uncaughtExceptionWebhook = {
    id: '1221893711449817229',
    token: 'VGYtYhqegCpNKzrL4NxZN_g7ETWQwp6idpH1dBXs4cAQJwbH_to3K1BTrVS11IEGPJA0'
}
@ApplyOptions<ListenerOptions>({
    once: true,
    event: "ready"
})

export class readyEvent extends Listener {
    private readonly style = dev ? yellow : blue;

    public override run() {
        this.printBanner();
        this.printStoreDebugInformation();

        process.on('unhandledRejection', error => {
            new WebhookClient({ id: unhandledRejectionWebhook.id, token: unhandledRejectionWebhook.token })
                .send({
                    username: this.container.client.user?.username,
                    avatarURL: this.container.client.user?.displayAvatarURL(),
                    content: `\`\`\`js\n${error}\`\`\``
                })
        });
        process.on('uncaughtException', error => {
            new WebhookClient({ id: uncaughtExceptionWebhook.id, token: uncaughtExceptionWebhook.token })
                .send({
                    username: this.container.client.user?.username,
                    avatarURL: this.container.client.user?.displayAvatarURL(),
                    content: `\`\`\`js\n${error}\`\`\``
                })
        });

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
