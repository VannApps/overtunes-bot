import { container } from "@sapphire/framework"
import { WebhookClient } from "discord.js"

const unhandledRejectionWebhook = {
    id: '1221893225082785863',
    token: 'bFBx2CX4kX0Zh3R9jUuZAAv29ekoNfuFtkBKy8yg1KTveoJyx8pM9-R-iLNU5oWWsDU8'
}

const uncaughtExceptionWebhook = {
    id: '1221893711449817229',
    token: 'VGYtYhqegCpNKzrL4NxZN_g7ETWQwp6idpH1dBXs4cAQJwbH_to3K1BTrVS11IEGPJA0'
}

export function errorHook(exception: boolean, error: any) {
    console.error(error)

    let webhookConfig = exception ? uncaughtExceptionWebhook : unhandledRejectionWebhook

    new WebhookClient({ id: webhookConfig.id, token: webhookConfig.token })
        .send({
            username: container.client.user?.username,
            avatarURL: container.client.user?.displayAvatarURL(),
            content: `\`\`\`js\n${JSON.stringify(error)}\`\`\``
        }).catch(() => undefined)
}