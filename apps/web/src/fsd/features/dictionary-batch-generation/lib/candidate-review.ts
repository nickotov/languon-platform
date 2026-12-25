import type {
    DictionaryImportPairsGenerationJob,
    DictionaryImportPairsGenerationProposal,
    DictionaryPastedTermsGenerationJob,
    DictionaryPastedTermsGenerationRowFailure,
} from '@languon/contracts';

export type BatchReviewJob =
    DictionaryImportPairsGenerationJob | DictionaryPastedTermsGenerationJob;

export type BatchReviewFailure =
    | DictionaryImportPairsGenerationProposal['failures'][number]
    | DictionaryPastedTermsGenerationRowFailure;

export function batchTerminalMessageKey(state: BatchReviewJob['state']) {
    switch (state) {
        case 'accepted':
            return 'dictionary.batch.state.accepted';
        case 'cancelled':
            return 'dictionary.batch.state.cancelled';
        case 'discarded':
            return 'dictionary.batch.state.discarded';
        case 'expired':
            return 'dictionary.batch.state.expired';
        default:
            return 'dictionary.batch.state.failed';
    }
}
