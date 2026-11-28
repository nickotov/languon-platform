import { S3Client } from '@aws-sdk/client-s3';
import type { loadAccountDeletionJournalEnvironment } from '../../../config/environment';
import { InMemoryAccountDeletionRecoveryJournal } from '../infrastructure/recovery/in-memory-account-deletion-recovery-journal';
import { S3AccountDeletionRecoveryJournal } from '../infrastructure/recovery/s3-account-deletion-recovery-journal';

export function createRecoveryJournal(
    journalEnvironment:
        ReturnType<typeof loadAccountDeletionJournalEnvironment> | undefined,
) {
    const deletionJournalClient = journalEnvironment
        ? new S3Client({
              credentials: {
                  accessKeyId: journalEnvironment.accessKeyId,
                  secretAccessKey: journalEnvironment.secretAccessKey,
              },
              ...(journalEnvironment.endpoint
                  ? { endpoint: journalEnvironment.endpoint }
                  : {}),
              forcePathStyle: journalEnvironment.forcePathStyle,
              maxAttempts: 2,
              region: journalEnvironment.region,
              requestHandler: {
                  requestTimeout: 5_000,
                  connectionTimeout: 3_000,
              },
          })
        : undefined;
    const deletionJournal =
        journalEnvironment && deletionJournalClient
            ? new S3AccountDeletionRecoveryJournal({
                  ...journalEnvironment,
                  client: deletionJournalClient,
              })
            : new InMemoryAccountDeletionRecoveryJournal();

    return {
        journal: deletionJournal,
        close: () => deletionJournalClient?.destroy(),
    };
}
