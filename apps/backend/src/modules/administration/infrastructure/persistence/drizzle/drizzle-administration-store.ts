import type {
    AdminAiCreditsQuery,
    AdminAiCreditsResponse,
    AdminAiSettingsResponse,
    AdminAuditEventsQuery,
    AdminDashboardResponse,
    AdminUserDetail,
    AdminUsersQuery,
    AdminUsersResponse,
} from '@languon/contracts';
import type {
    AdminAiCreditAdjustmentMutationInput,
    AdminAiCreditPolicyMutationInput,
    AdminAiSettingsMutationInput,
    AdminAuditWrite,
    AdministrationStore,
    AdminUserMutationInput,
} from '../../../application/ports/administration-store';
import { aiSettings, updateAiSettings } from './administration-ai-settings';
import {
    adjustAiCredits,
    aiCredits,
    updateAiCreditPolicy,
} from './administration-credit-operations';
import { type AdministrationStoreContext } from './administration-persistence-support';
import {
    dashboard,
    findActiveMembership,
    findUser,
    listAuditEvents,
    listUsers,
    recordAudit,
} from './administration-read-operations';
import {
    cancelUserDeletion,
    disableUser,
    restoreUser,
} from './administration-user-mutations';
export class DrizzleAdministrationStore implements AdministrationStore {
    public constructor(
        private readonly persistence: AdministrationStoreContext,
    ) {}

    public async findActiveMembership(userId: string) {
        return findActiveMembership(this.persistence, userId);
    }

    public async aiSettings(): Promise<AdminAiSettingsResponse> {
        return aiSettings(this.persistence);
    }

    public async aiCredits(
        userId: string,
        query: AdminAiCreditsQuery,
        at: Date,
    ): Promise<AdminAiCreditsResponse> {
        return aiCredits(this.persistence, userId, query, at);
    }

    public updateAiCreditPolicy(input: AdminAiCreditPolicyMutationInput) {
        return updateAiCreditPolicy(this.persistence, input);
    }

    public adjustAiCredits(input: AdminAiCreditAdjustmentMutationInput) {
        return adjustAiCredits(this.persistence, input);
    }

    public async updateAiSettings(
        input: AdminAiSettingsMutationInput,
    ): Promise<AdminAiSettingsResponse> {
        return updateAiSettings(this.persistence, input);
    }

    public async dashboard(): Promise<AdminDashboardResponse> {
        return dashboard(this.persistence);
    }

    public async listUsers(
        input: AdminUsersQuery,
    ): Promise<AdminUsersResponse> {
        return listUsers(this.persistence, input);
    }

    public findUser(userId: string): Promise<AdminUserDetail | null> {
        return findUser(this.persistence, userId);
    }

    public async listAuditEvents(input: AdminAuditEventsQuery) {
        return listAuditEvents(this.persistence, input);
    }

    public async recordAudit(input: AdminAuditWrite): Promise<void> {
        return recordAudit(this.persistence, input);
    }

    public disableUser(input: AdminUserMutationInput) {
        return disableUser(this.persistence, input);
    }

    public restoreUser(input: AdminUserMutationInput) {
        return restoreUser(this.persistence, input);
    }

    public cancelUserDeletion(
        input: AdminUserMutationInput,
    ): Promise<AdminUserDetail> {
        return cancelUserDeletion(this.persistence, input);
    }
}
