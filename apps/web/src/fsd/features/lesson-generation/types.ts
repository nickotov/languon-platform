import type { ReactNode } from 'react';
import type {
    KnowledgeBody,
    LearningBlock,
    GenerationRunSummary,
    ConversationEditorContext,
} from '@languon/contracts';

/** The widget composes the document renderer without importing a sibling feature. */
export type PreparedLessonRenderer = (
    body: KnowledgeBody,
    dependencies?: LearningBlock[],
    headingInPanel?: boolean,
) => ReactNode;

export type CompletedLessonRenderer = (
    proposalId: string,
    onClose: () => void,
) => ReactNode;

/** The transcript owns the open preview as a run moves into its published reply. */
export type LessonPreviewSelection = {
    runId: string | null;
    select(runId: string | null): void;
};

export type PreparedVocabularyDraft = {
    noteId: string;
    branchId: string;
    contains(blockId: string): boolean;
    append(block: Extract<LearningBlock, { type: 'vocabulary' }>): boolean;
};

export type LessonRunAction =
    | {
          kind: 'continue';
          run: GenerationRunSummary;
          acknowledgedUncertainTurnId?: string;
      }
    | { kind: 'stop' | 'discard'; run: GenerationRunSummary }
    | {
          kind: 'revise';
          run: GenerationRunSummary;
          instruction: string;
          acknowledgedUncertainTurnId?: string;
      }
    | { kind: 'applyRevision'; run: GenerationRunSummary; candidateId: string }
    | {
          kind: 'resolveSource';
          run: GenerationRunSummary;
          choice: 'keep-snapshot' | 'refresh';
          sourceId?: string;
          editorContext?: ConversationEditorContext;
      };
