import type {
    ConversationActionQuote,
    DictionaryChatGenerationContext,
    CopiedAttachment,
    LearningBlock,
    ConversationSource,
} from '@languon/contracts';

export class ConversationError extends Error {
    constructor(
        public readonly code: string,
        message: string,
    ) {
        super(message);
        this.name = 'ConversationError';
    }
}

export class LessonAllowanceExceededError extends ConversationError {
    constructor(public readonly suggestedVocabularyCount?: number) {
        super(
            'generation_scope_change',
            'The planned lesson exceeds its available allowance. Request fewer units or a smaller lesson.',
        );

        this.name = 'LessonAllowanceExceededError';
    }
}

export const conversationUnavailable = () =>
    new ConversationError(
        'conversation_not_found',
        'This conversation is unavailable.',
    );

export type SourceAuthority = {
    sourceOwnerId: string;
    share?: { id?: string; digest: string; version: number };
};

export type SourceMaterial = CopiedAttachment;
export type ConversationSourceSnapshot = {
    dictionaryGenerationContext?: DictionaryChatGenerationContext;
    proposalBlocks?: { proposalId: string; block: LearningBlock }[];
    blockOperationRequestId?: string;
    completedBlockOperations?: {
        operationId: string;
        proposalId: string;
        blocks: LearningBlock[];
    }[];
    blockReferences?: string[];
    learningBlocks?: SourceMaterial[];
    blockTarget?: {
        branchId: string;
        version: number;
        material?: SourceMaterial[];
    };
    version: string;
    title: string;
    description: string | null;
    studiedLanguage: string | null;
    provenance: 'saved' | 'draft';
    material: SourceMaterial[];
    scope?: 'complete' | 'selected-material' | 'workspace';
};

export class ConversationActionConfirmationRequired extends ConversationError {
    constructor(public readonly quote: ConversationActionQuote) {
        super(
            'action_confirmation_required',
            quote.scope === 'listening-lesson'
                ? 'Confirm the allowance for the remaining lesson text and recording.'
                : 'The available budget permits a smaller response. Confirm the refreshed allowance to send.',
        );
    }
}

export const isReadOnlyKnowledgeSource = (
    source: ConversationSource,
): boolean =>
    source.kind === 'knowledge' &&
    (!!source.shareLocator || source.view === 'saved');
