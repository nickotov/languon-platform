import { createNavigationRoutes } from './interface/http/navigation.routes';
import { createNavigationSessionResolver } from './interface/http/navigation-session';
import type { RateLimiter } from '../authentication';
import { createDictionaryNavigationReader } from '../dictionaries/infrastructure/navigation-reader';
import { createTextNavigationReader } from '../texts/infrastructure/navigation-reader';
import { createKnowledgeNavigationReader } from '../knowledge/infrastructure/navigation-reader';
import { NavigationService } from './application/navigation-service';
import {
    DrizzleNavigationMetadataStore,
    type NavigationDatabase,
} from './infrastructure/persistence/drizzle/drizzle-navigation-metadata-store';
export function createNavigationDependencies(options: {
    database: NavigationDatabase;
    authenticate: (token: string) => Promise<{ userId: string }>;
    rateLimiter: RateLimiter;
}) {
    const service = new NavigationService({
        metadata: new DrizzleNavigationMetadataStore(options.database),
        readers: [
            createDictionaryNavigationReader(options.database),
            createTextNavigationReader(options.database),
            createKnowledgeNavigationReader(options.database),
        ],
    });

    return {
        service,
        resolveSession: createNavigationSessionResolver(
            options.authenticate,
            options.rateLimiter,
        ),
    };
}

export function createNavigationModule(
    options: Parameters<typeof createNavigationDependencies>[0] &
        Pick<Parameters<typeof createNavigationRoutes>[0], 'policy'>,
) {
    return createNavigationRoutes({
        ...createNavigationDependencies(options),
        policy: options.policy,
    });
}
