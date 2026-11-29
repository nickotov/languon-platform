import type { BlockInsertionBookmark } from './lib/block-insertion-bookmark';
import type { EditorTargetAnchor } from './lib/editor-target-anchor';
import type {
    CopyKnowledgeTextRequest,
    CopyKnowledgeVocabularyRequest,
    KnowledgeTextLibraryPreview,
    KnowledgeVocabularyPreview,
    LearningBlock,
} from '@languon/contracts';
export type LibraryContentBlock = Extract<
    LearningBlock,
    { type: 'vocabulary' | 'bilingual-text' }
>;
/** Preview and publication retain the same request identity for safe retries. */
export type PreparedLibraryCopy =
    | {
          kind: 'vocabulary';
          request: CopyKnowledgeVocabularyRequest;
          content: KnowledgeVocabularyPreview;
      }
    | {
          kind: 'text';
          request: CopyKnowledgeTextRequest;
          content: KnowledgeTextLibraryPreview;
      };

export type CopyDestination = { noteId: string; branchId: string };

export type KnowledgeEditorHandle = {
    captureBlockInsertion(): BlockInsertionBookmark | null;
    appendLearningBlock(block: LearningBlock): boolean;
    replaceLearningBlock(
        expected: LearningBlock,
        replacement: LearningBlock,
    ): 'applied' | 'changed' | 'missing' | 'invalid';
    getSnapshot(targetId?: string | null): {
        content: string;
        selectedPassage?: string;
        targetId?: string;
        editorTarget: Omit<EditorTargetAnchor, 'documentHash'>;
    };
    restoreTarget(anchor: EditorTargetAnchor): Promise<string | null>;
    applyProposal(
        text: string,
        action: 'insert' | 'append' | 'replace',
        targetId?: string,
        format?: 'markdown' | 'plain-text',
    ): 'applied' | 'changed' | 'missing' | 'invalid';
    getProposalPreview(targetId?: string): {
        original: string;
        current: string;
        before: string;
        after: string;
        end: string;
        changed: boolean;
    } | null;
    getProposalPosition(
        targetId: string,
    ): { top: number; left: number; width: number } | null;
    showTarget(targetId: string): void;
    getTargetComparison(targetId?: string): {
        original: string;
        current: string;
    } | null;
};
