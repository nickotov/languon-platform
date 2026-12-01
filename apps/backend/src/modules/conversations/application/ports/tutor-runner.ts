import type { ConversationSourceSnapshot } from '../../domain/conversation';
import type { GenerationRunCallbacks } from './generation-run';
import type { TextAiProviderUsage } from '../../../text-ai';
import type {
    GenerationRunSummary,
    ChatPreferences,
    DictionaryChatSnippetInput,
    DictionaryChatSnippet,
    ConversationResponseMetadata,
    KnowledgeNoteContent,
    LearningContentProposalInput,
    LearningBlock,
    KnowledgeBody,
    ConversationToolCall,
    ConversationEditorTarget,
} from '@languon/contracts';

/** Content of one completed prose or bilingual task, re-read under the current turn lease. */
export interface GeneratedReading {
    key: string;
    title: string;
    text: string;
    publishedAt?: string;
}

export interface TutorProposalReadback {
    id: string;
    body: KnowledgeBody;
    sameBranch?: boolean;
    publishedAt?: string;
}

/** Application-owned persistence boundary. Implementations fence every write to the claimed turn. */
export interface TutorMemoryMessage {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    createdAt: string;
    attachments?: TutorContextMaterial[];
    /** Private model parts on the canonical message row; never returned directly to a client. */
    modelContent?: Record<string, unknown>;
    editorTarget?: ConversationEditorTarget;
}

export interface TutorMemoryPort {
    listMessages(input: {
        ids?: string[];
        after?: string;
        before?: string;
        offset: number;
        limit: number;
        order: 'asc' | 'desc';
    }): Promise<{ messages: TutorMemoryMessage[]; total: number }>;
    /** Idempotent merges preserve previously stored original text and ownership. */
    saveMessages(messages: TutorMemoryMessage[]): Promise<void>;
    readState(key: string): Promise<Record<string, unknown> | null>;
    /** The supplied entries are written atomically under the operation fence. */
    writeState(
        entries: Record<string, Record<string, unknown>>,
        validationIds?: string[],
    ): Promise<void>;
}

export type TutorCallPurpose =
    'answer' | 'planning' | 'authoring' | 'observation' | 'reflection';

export interface TutorCallAdmission {
    callId: string;
    /** Host-owned validation group. Structured output is ineligible until accepted. */
    validationId?: string;
    purpose: TutorCallPurpose;
    inputTokenEstimate: number;
    maxOutputTokens: number;
    /** Actual provider finish reason, retained even when numerical usage is unavailable. */
    outputLimitReached?: boolean;
    /** Positive provider finish witness; refusals and unknown/error finishes are false. */
    providerCompleted?: boolean;
}

export interface TutorCallUsage extends TextAiProviderUsage {
    outputLimitReached?: boolean;
}

/** Durable accounting surrounds every actual provider dispatch, including memory processing. */
export interface TutorAccountingPort {
    admit(
        call: TutorCallAdmission,
    ): Promise<void | { maxOutputTokens: number }>;
    settle(call: TutorCallAdmission, usage: TutorCallUsage): Promise<void>;
    validateStructuredCall?(
        call: TutorCallAdmission,
        result: { accepted: boolean },
    ): Promise<void>;
    /** Missing usage is unknown, never a fabricated zero. Must retain the admitted liability. */
    fail(
        call: TutorCallAdmission,
        reason: 'provider-error' | 'missing-usage' | 'aborted',
        usage?: TutorCallUsage,
    ): Promise<void>;
}

export interface TutorContextMaterial {
    id: string;
    label: string;
    content: string;
}

export interface TutorRunInput
    extends
        GenerationRunCallbacks,
        Pick<
            ConversationSourceSnapshot,
            | 'proposalBlocks'
            | 'blockOperationRequestId'
            | 'completedBlockOperations'
        > {
    conversationId: string;
    /** Current authorized Knowledge identity/version for freezing selected prose. */
    sourceNote?: { noteId: string; noteVersion: number };
    /** Server-resolved source capability; never inferred from model instructions. */
    readOnlySource?: boolean;
    canProposeDictionarySnippet?: boolean;
    onDictionarySnippet?(
        input: DictionaryChatSnippetInput,
    ): Promise<{ id: string }>;
    readDictionarySnippet?(id: string): Promise<DictionaryChatSnippet>;
    /** Extra wallet authority was granted only for planning and a single vocabulary list. */
    vocabularyPlanRequired?: boolean;
    canProposeBlocks?: boolean;
    onContentProposal?(
        input: LearningContentProposalInput,
        validationIds?: string[],
    ): Promise<{ id: string }>;
    /** One publication transaction for a complete multi-target revision. */
    onContentBatch?(
        inputs: LearningContentProposalInput[],
        validationIds?: string[],
    ): Promise<{ id: string }[]>;
    readLatestGeneration?(): Promise<
        | Pick<GenerationRunSummary, 'state' | 'pauseReason' | 'tasks'>
        | undefined
    >;
    readGeneratedReadings?(): Promise<GeneratedReading[]>;
    readContentProposal?(id: string): Promise<TutorProposalReadback>;
    ownerId: string;
    operationId: string;
    conversationCreatedAt: string;
    message: TutorMemoryMessage;
    preferences: ChatPreferences;
    /** Authorized, bounded source metadata/current text. No share secrets or source instructions. */
    sourceContext: Record<string, unknown>;
    /** Ephemeral approved data, never persisted as a message or memory state. */
    portraitContext?: unknown;
    memory: TutorMemoryPort;
    signal: AbortSignal;
    onDelta(input: { messageId: string; text: string }): Promise<void>;
    onTool?(call: ConversationToolCall): Promise<void>;
    onResponseMetadata?(metadata: ConversationResponseMetadata): Promise<void>;
    onDraft(content: KnowledgeNoteContent): Promise<{ id: string }>;
    /** Host-only typed blocks explicitly selected in the admitted draft snapshot. */
    readSelectedDraftBlocks?(ids: readonly string[]): LearningBlock[];
    readContext(input: {
        query: string;
        limit: number;
        blockIds?: string[] | undefined;
        proposalBlock?: { proposalId: string; blockId: string } | undefined;
    }): Promise<{ material: TutorContextMaterial[]; total: number }>;
}

export interface TutorRunner {
    run(input: TutorRunInput): Promise<{ text: string }>;
}

/** Prepared model context; canonical stored messages are never replaced by this view. */
export interface PreparedTutorHistory {
    observations?: string;
    messages: { role: 'user' | 'assistant'; content: string }[];
}
