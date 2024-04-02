import { inviteComponent } from '#lib/inviteBotComponent';
import type { ChatInputCommandDeniedPayload, Events } from '@sapphire/framework';
import { Listener, UserError } from '@sapphire/framework';
import { ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder } from 'discord.js';
import config from "../../../../config.json"

export class UserEvent extends Listener<typeof Events.ChatInputCommandDenied> {
	public override async run({ context, message: content }: UserError, { interaction }: ChatInputCommandDeniedPayload) {
		// `context: { silent: true }` should make UserError silent:
		// Use cases for this are for example permissions error when running the `eval` command.
		if (Reflect.get(Object(context), 'silent')) return;

		const components = [
			Reflect.get(Object(context), 'withInvite') ? inviteComponent : undefined,
			Reflect.get(Object(context), 'withVote') ? (
				new ActionRowBuilder<ButtonBuilder>()
					.addComponents(
						new ButtonBuilder()
							.setStyle(ButtonStyle.Link)
							.setLabel("Vote for Overtunes")
							.setURL(config["vote_link"])
					)
			) : undefined
		]

		return interaction.reply({
			embeds: [
				new EmbedBuilder()
					.setDescription(content)
					.setColor("Red")
			],
			components: components.filter((component): component is Exclude<typeof component, undefined> => Boolean(component))
		});
	}
}
