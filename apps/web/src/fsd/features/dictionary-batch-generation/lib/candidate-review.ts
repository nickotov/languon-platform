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
