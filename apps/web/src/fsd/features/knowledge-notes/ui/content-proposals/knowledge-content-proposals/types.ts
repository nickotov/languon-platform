import type { GeneratedBlockReference } from '../../../lib/generated-block-references';
import type { BlockInsertionBookmark } from '../../../lib/block-insertion-bookmark';
import type {
    KnowledgeContentProposal,
    KnowledgeWorkingBranch,
    LearningBlock,
    KnowledgeNode,
} from '@languon/contracts';
import type { LearningBlockPlayback } from '@/fsd/entities/learning-blocks';
import type { ConversationSessionRequest } from '@/fsd/entities/conversation';
export type KnowledgeContentProposalContext = {
    requestWithSession: ConversationSessionRequest;
    conversationId: string;
    branchId: string;
    branchVersion: number;
    workingDocument?: KnowledgeNode | undefined;
    disabled?: boolean | undefined;
    appendPreparedVocabulary?(
        block: Extract<LearningBlock, { type: 'vocabulary' }>,
    ): boolean;
    captureInsertion?(): BlockInsertionBookmark | null;
    refreshLessonDraft?(): Promise<void>;
    beforeApply(): Promise<{ branchId: string; version: number }>;
    onApplied(branch: KnowledgeWorkingBranch): void | Promise<void>;
    onApplyingChange?(busy: boolean): void;
    onShowBlocks?(blockIds: string[]): void;
    getBlockLabel?(blockId: string): string | undefined;
    getPlayback?(
        proposal: KnowledgeContentProposal,
    ): LearningBlockPlayback | undefined;
    onMentionGeneratedBlock?(source: GeneratedBlockReference): void;
    onAskAgain?(proposal: KnowledgeContentProposal): void;
};
