export { KnowledgeNoteForm } from './ui/knowledge-note-form/knowledge-note-form';
export { KnowledgeEditor } from './ui/knowledge-editor/knowledge-editor';
export type { KnowledgeEditorHandle } from './ui/knowledge-editor/knowledge-editor';
export { KnowledgeProposalContent } from './ui/knowledge-proposal-content/knowledge-proposal-content';
export {
    parseProposalMarkdown,
    proposalPlainTextDocument,
    ProposalMarkdownError,
} from './lib/proposal-markdown';

export type {
    KnowledgeTutorAction,
    KnowledgeWorkspaceEditorOptions,
} from './ui/knowledge-note-form/knowledge-note-form';

export { knowledgeProposalLabels } from './ui/knowledge-proposal-content/knowledge-proposal-copy';

export { KnowledgeDocumentView } from './ui/knowledge-document-view/knowledge-document-view';
export { learningBlockPlainText } from './lib/learning-block-text';

export type { KnowledgeLibraryContext } from './api/library-copy-api';
export type { KnowledgeBlockCopyContext } from './api/block-copy-api';
export {
    KnowledgeContentProposals,
    KnowledgeContentProposalsForTurn,
} from './ui/content-proposals/knowledge-content-proposals';
export type { KnowledgeContentProposalContext } from './ui/content-proposals/knowledge-content-proposals';

export { BlockLibrarySave } from './ui/library-copy/block-library-save/block-library-save';
export { localizedBlockLabels as knowledgeLearningBlockLabels } from './ui/learning-block-authoring/block-locales';

export type { KnowledgeReadingBlockOverrides } from './ui/knowledge-document-view/ui/reader-learning-block/reader-learning-block';

export {
    knowledgeBlockReferences,
    knowledgeBlockMentionIds,
} from './lib/knowledge-block-references';
export type { KnowledgeBlockReference } from './lib/knowledge-block-references';

export { contentProposalCompletionKey } from './lib/proposal-completions';
export { ExerciseGenerationPicker } from './ui/exercise-generation-picker/exercise-generation-picker';
export { exerciseGenerationCopy } from './lib/exercise-generation-copy';
export type { PreparedExerciseRequest } from './hooks/use-exercise-generation';

export {
    generatedBlockReferences,
    type GeneratedBlockReference,
} from './lib/generated-block-references';
export {
    useGeneratedBlockHistory,
    useGeneratedBlockReferences,
} from './ui/content-proposals/knowledge-content-proposals/proposal-list-context';
export { contentProposalBlocks } from './lib/content-proposal-blocks';

export { LessonDocumentBlocks } from './ui/content-proposals/lesson-document-blocks/lesson-document-blocks';
export { PreparedLessonDocument } from './ui/content-proposals/prepared-lesson-document/prepared-lesson-document';
export { LessonProposalReviewForRun } from './ui/content-proposals/lesson-proposal-review-for-run/lesson-proposal-review-for-run';

export { useListedContentProposals } from './ui/content-proposals/knowledge-content-proposals/proposal-list-context';
export { LessonProposalActions } from './ui/content-proposals/lesson-proposal-actions/lesson-proposal-actions';
