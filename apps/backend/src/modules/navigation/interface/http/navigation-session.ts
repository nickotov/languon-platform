import type { RateLimiter } from '../../../authentication';
import type {
    NavigationActor,
    NavigationRequestContext,
} from '../../application/navigation-service';
import { NavigationError } from '../../application/navigation-ports';

export function createNavigationSessionResolver(
    authenticate: (token: string) => Promise<NavigationActor>,
    rateLimiter: RateLimiter,
) {
    return async (
        token: string,
        context: NavigationRequestContext,
    ): Promise<NavigationActor> => {
        context.signal.throwIfAborted();
        const ip = await rateLimiter.consume({
            scope: 'navigation-http',
            subject: context.clientAddress,
            limit: 240,
            windowMs: 60000,
            signal: context.signal,
        });

        if (!ip.allowed) {
            throw new NavigationError(
                'rate_limited',
                'Too many requests. Please try again shortly.',
            );
        }

        const { userId } = await authenticate(token);
        const owner = await rateLimiter.consume({
            scope: 'navigation-owner',
            subject: userId,
            limit: 240,
            windowMs: 60000,
            signal: context.signal,
        });

        if (!owner.allowed) {
            throw new NavigationError(
                'rate_limited',
                'Too many requests. Please try again shortly.',
            );
        }

        context.signal.throwIfAborted();

        return { userId };
    };
}
