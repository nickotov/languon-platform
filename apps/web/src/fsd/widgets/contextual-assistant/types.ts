import type {
    KnowledgeBlockReference,
    KnowledgeContentProposalContext,
} from '@/fsd/features/knowledge-notes';
import type {
    ConversationEditorTarget,
    ConversationSource,
    ExerciseActivityId,
} from '@languon/contracts';

export type AssistantRequest = {
    id: string;
    prompt?: string | undefined;
    passage?: string | undefined;
    blockIds?: string[] | undefined;
    exercisePicker?: boolean | undefined;
    exerciseActivityId?: ExerciseActivityId | undefined;
};

export type ContextualAssistantProps = {
    /** Prefills a question for explicit Send; never grants editing or auto-send authority. */
    request?: AssistantRequest | undefined;
    blocks?: KnowledgeBlockReference[] | undefined;
    source: ConversationSource;
    contextLabel?: string | undefined;
    shareKey?: string | undefined;
    currentDraft?: string | undefined;
    selectionRootId?: string | undefined;
    workspace?: WorkspaceAssistantProps | undefined;
    /** Present only for an owned active dictionary; server authorization remains authoritative. */
    dictionarySnippets?: { dictionaryId: string } | undefined;
};

export type AssistantPanelProps = ContextualAssistantProps & {
    actorId: string;
    selectedPassage: { id: string; text: string } | null;
    folded: boolean;
    onFold(): void;
    onExpand(): void;
    onSelectFromPage(): void;
};

export type WorkspaceEditorSnapshot = {
    /** Complete plain-text body at Send, including unsaved edits. */
    content: string;
    selectedPassage?: string | undefined;
    /** Stable editor-owned target identity, mapped through later edits. */
    targetId?: string | undefined;
    editorTarget: Omit<
        ConversationEditorTarget,
        'documentHash' | 'proposalMode'
    >;
};

export type WorkspaceProposalAction = 'insert' | 'append' | 'replace';

export type WorkspaceProposalPreview = {
    original: string;
    current: string;
    before: string;
    after: string;
    end: string;
    changed: boolean;
};

export type WorkspaceAssistantProps = {
    contentProposalContext?:
        | Omit<
              KnowledgeContentProposalContext,
              'requestWithSession' | 'conversationId'
          >
        | undefined;
    request?:
        | {
              id: string;
              passage?: string;
              prompt?: string;
              autoSend?: boolean;
              blockIds?: string[];
              targetId?: string;
              exercisePicker?: boolean;
              exerciseActivityId?: ExerciseActivityId;
          }
        | undefined;
    proposalRootId?: string | undefined;
    inlineProposalRootId?: string | undefined;
    getProposalPosition?(
        targetId?: string,
    ): { top: number; left: number; width: number } | null;
    editorCharacters?: number | undefined;
    getProposalPreview?(
        targetId?: string,
        anchor?: ConversationEditorTarget,
    ): WorkspaceProposalPreview | null;
    onShowTarget?(targetId?: string): void;
    getSnapshot(targetId?: string | null): WorkspaceEditorSnapshot;
    /** Persist the working draft before creating a turn from the frozen snapshot. */
    beforeSend?(): Promise<void | { id: string; version: number }>;
    restoreTarget?(anchor: ConversationEditorTarget): Promise<string | null>;
    onSent?(firstMessage: boolean): void;
    onBusyChange?(busy: boolean): void;
    onAcceptProposal(
        text: string,
        action: WorkspaceProposalAction,
        targetId?: string,
        format?: 'markdown' | 'plain-text',
    ): 'applied' | 'changed' | 'missing' | 'invalid';
    onConflictProposal?(
        text: string,
        action: WorkspaceProposalAction,
        targetId?: string,
        anchor?: ConversationEditorTarget,
        format?: 'markdown' | 'plain-text',
    ): void;
    editorLimit?: number | undefined;
    referenceLimit?: number | undefined;
};
