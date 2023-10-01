import { ApplyOptions } from '@sapphire/decorators';
import { Route, methods, type ApiRequest, type ApiResponse } from '@sapphire/plugin-api';
import prettyMilliseconds from '../lib/prettyMillisecond';

@ApplyOptions<Route.Options>({ route: `uptime` })
export class UserRoute extends Route {
    public override[methods.GET](_request: ApiRequest, response: ApiResponse) {
        response.json({ message: prettyMilliseconds(this.container.client.uptime!) });
    }
}
