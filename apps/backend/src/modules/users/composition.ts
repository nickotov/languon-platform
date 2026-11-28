import { UserProfileService } from './application/user-profile-service';
import { DrizzleUsersUnitOfWork } from './infrastructure/persistence/drizzle/drizzle-users-unit-of-work';
import { AccountDeletionService } from './application/account-deletion-service';
import { DrizzleAccountDeletionStore } from './infrastructure/persistence/drizzle/drizzle-account-deletion-store';
import { DrizzleOwnerDeletionPreparation } from './infrastructure/persistence/drizzle/drizzle-owner-deletion-preparation';

import type { UserProfileRouteDependencies } from './interface/http/user-profile.routes';

type DeletionDependencies = ConstructorParameters<
    typeof AccountDeletionService
>[0];
export function createUserProfileModule(options: {
    accessTokens: UserProfileRouteDependencies['accessTokens'];
    authentication: DeletionDependencies['authentication'] &
        UserProfileRouteDependencies['authentication'];
    clock: DeletionDependencies['clock'];
    database: ConstructorParameters<typeof DrizzleUsersUnitOfWork>[0];
    policy: UserProfileRouteDependencies['policy'];
    journal: DeletionDependencies['journal'];
}) {
    return {
        accessTokens: options.accessTokens,
        authentication: options.authentication,
        policy: options.policy,
        profiles: new UserProfileService(
            new DrizzleUsersUnitOfWork(options.database),
        ),
        deletions: new AccountDeletionService({
            authentication: options.authentication,
            clock: options.clock,
            journal: options.journal,
            preparation: new DrizzleOwnerDeletionPreparation(options.database),
            store: new DrizzleAccountDeletionStore(options.database),
        }),
    };
}
