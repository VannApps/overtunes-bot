import { ApplyOptions } from '@sapphire/decorators';
import { Route, methods, type ApiRequest, type ApiResponse } from '@sapphire/plugin-api';

@ApplyOptions<Route.Options>({
    route: 'commands'
})

export class UserRoute extends Route {
    public override async[methods.GET](_request: ApiRequest, response: ApiResponse) {
        const commands = this.container.stores.get('commands')

        response.json({
            data: commands.filter((command) => (command.category !== 'owner') && (command.enabled)).map((command) => ({
                name: command.name,
                description: command.description,
                aliases: command.aliases,
                category: command.category,
                options: command.options,
            }))
        });
    }
}
