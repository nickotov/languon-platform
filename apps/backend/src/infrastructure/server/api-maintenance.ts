import { createPostgresClient, createDrizzleDatabase } from '@languon/database';
import { databaseSchema } from '../database/schema';
import {
    createAccountingReportStore,
    startAccountingReportWorker,
} from '../../modules/ai-credits/composition';
import { pruneExpiredSecurityEvents } from '../../modules/authentication/composition';
import {
    maintainTextAiAccounting,
    startAccountingMaintenance,
} from '../text-ai/accounting-maintenance';

interface MaintenanceOperations {
    maintainConversationAccounting(): Promise<unknown>;
    prepareNextRecordingLesson(): Promise<void>;
    processListeningRecording(signal: AbortSignal): Promise<void>;
}

export function openApiMaintenance(databaseUrl: string) {
    const accountingReportingClient = createPostgresClient({
        databaseUrl: databaseUrl,
        maxConnections: 1,
    });
    const accountingReportingStore = createAccountingReportStore(
        createDrizzleDatabase(accountingReportingClient, databaseSchema),
    );
    const accountingMaintenanceClient = createPostgresClient({
        databaseUrl: databaseUrl,
        maxConnections: 1,
    });
    const accountingMaintenanceDatabase = createDrizzleDatabase(
        accountingMaintenanceClient,
        databaseSchema,
    );

    function start(operations: MaintenanceOperations) {
        const accountingReportWorker = startAccountingReportWorker({
            refreshNextReport: () =>
                accountingReportingStore.refreshNextReport(),
            // Never log driver exceptions: these can include monetary/personal records.
            onError: () =>
                console.error(
                    'Accounting report refresh failed; retry scheduled.',
                ),
        });
        let lastAccountingMaintenanceWarning = 0;
        const accountingMaintenance = startAccountingMaintenance({
            maintain: async () => {
                await maintainTextAiAccounting(accountingMaintenanceDatabase);
                await operations.maintainConversationAccounting();
            },
            onError: () => {
                if (Date.now() - lastAccountingMaintenanceWarning > 60_000) {
                    lastAccountingMaintenanceWarning = Date.now();
                    console.error(
                        'Accounting maintenance deferred; retry scheduled.',
                    );
                }
            },
        });

        const authEventRetention = startAccountingMaintenance({
            intervalMs: 60_000,
            maintain: async () => {
                const oldestOverdueSeconds = await pruneExpiredSecurityEvents(
                    accountingMaintenanceDatabase,
                );

                if (oldestOverdueSeconds !== undefined) {
                    console.warn('Authentication audit expiry backlog.', {
                        oldestOverdueSeconds,
                    });
                }
            },
            onError: () =>
                console.error(
                    'Authentication audit expiry failed; retry scheduled.',
                ),
        });

        const listeningShutdown = new AbortController();
        let lastListeningMaintenanceWarning = 0;
        function reportListeningMaintenanceFailure() {
            if (
                !listeningShutdown.signal.aborted &&
                Date.now() - lastListeningMaintenanceWarning > 60_000
            ) {
                lastListeningMaintenanceWarning = Date.now();
                console.error(
                    'Listening preparation deferred; the same request will resume.',
                );
            }
        }

        // A slow synthesis must not delay other learners' offers or admissions.
        const listeningAdmissionMaintenance = startAccountingMaintenance({
            maintain: () => operations.prepareNextRecordingLesson(),
            onError: reportListeningMaintenanceFailure,
        });
        const listeningMaintenance = startAccountingMaintenance({
            maintain: () =>
                operations.processListeningRecording(listeningShutdown.signal),
            onError: reportListeningMaintenanceFailure,
        });

        return [
            () => {
                listeningShutdown.abort();

                return listeningMaintenance.stop();
            },
            () => listeningAdmissionMaintenance.stop(),
            () => accountingReportWorker.stop(),
            () => accountingMaintenance.stop(),
            () => authEventRetention.stop(),
        ];
    }

    return {
        start,
        closeResources: [
            () => accountingMaintenanceClient.end(),
            () => accountingReportingClient.end(),
        ],
    };
}
