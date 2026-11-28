import type {
    AdminSentenceLibraryMutationRequest,
    AdminAuditAction,
} from '@languon/contracts';

export function sentenceLibraryAuditAction(
    operation: AdminSentenceLibraryMutationRequest['operation'],
): AdminAuditAction {
    switch (operation) {
        case 'archive':
            return 'sentence_personally_archived';
        case 'restore':
            return 'sentence_personally_restored';
        case 'global-archive':
            return 'sentence_globally_archived';
        case 'global-restore':
            return 'sentence_globally_restored';
        case 'delete':
            return 'sentence_permanently_deleted';
    }
}
