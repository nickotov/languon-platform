import type { KnowledgeExerciseEvaluationInput } from '../../../knowledge';
import type { KnowledgeExerciseEvaluationResult } from '@languon/contracts';
import type { KnowledgeBlockFieldResult } from '@languon/contracts';
import type { KnowledgeFieldActionInput } from '../../../knowledge';
import type { KnowledgeLearningSourceBinding } from '../../../knowledge';
import type { TextAiProviderUsage } from '../../../text-ai';
import type { TextAiProviderLeaseContext } from '../../../text-ai';
import type {
    EnqueueTextDetectionRequest,
    EnqueueTextTranslationRequest,
    TextDetectionResult,
    TextSourceSegment,
    TextTranslationProposal,
    TextTranslationSegment,
} from '@languon/contracts';
import type {
    TextAiExecutionSnapshot,
    TextAiProviderBudgetPolicy,
} from '../../../text-ai';
export type TextJobKind = 'text-detection' | 'text-translation';
export type TextJobInput =
    | ({ kind: 'text-detection' } & EnqueueTextDetectionRequest)
    | ({
          kind: 'text-translation';
          segments: TextSourceSegment[];
          knowledgeSource?: KnowledgeLearningSourceBinding;
          knowledgeFieldAction?: KnowledgeFieldActionInput;
          knowledgeExerciseEvaluation?: KnowledgeExerciseEvaluationInput;
      } & EnqueueTextTranslationRequest);
export type TextJobResult =
    | TextDetectionResult
    | TextTranslationProposal
    | KnowledgeBlockFieldResult
    | KnowledgeExerciseEvaluationResult;
export type TextsTokenUsage = TextAiProviderUsage;
export interface TextsProviderCall {
    providerAttempt?: TextAiProviderLeaseContext;
    input: TextJobInput;
    execution: TextAiExecutionSnapshot;
    budget: TextAiProviderBudgetPolicy;
    idempotencyKey: string;
    signal: AbortSignal;
}
export interface TextsAiProvider {
    run(call: TextsProviderCall): Promise<{
        draft:
            | TextDetectionResult
            | { translation: TextTranslationSegment[] }
            | KnowledgeBlockFieldResult
            | KnowledgeExerciseEvaluationResult;
        usage?: TextsTokenUsage;
    }>;
}
export class TextsAiError extends Error {
    executionOutcome?: 'rejected' | 'completed' | 'ambiguous';
    constructor(
        readonly code: string,
        message: string = code,
    ) {
        super(message);
        this.name = 'TextsAiError';
    }
}
export class TextsCreditsExhaustedError extends TextsAiError {
    constructor() {
        super('ai_credits_exhausted');
    }
}
export class TextsProviderInvalidOutputError extends TextsAiError {
    override executionOutcome = 'completed' as const;
    constructor(readonly usage?: TextsTokenUsage) {
        super('invalid_model_output');
    }
}
