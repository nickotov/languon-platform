import type {
    KnowledgeContentProposal,
    LearningBlock,
} from '@languon/contracts';
import {
    knowledgeBlockReferences,
    contentProposalBlocks,
} from '@/fsd/features/knowledge-notes';
import type { useKnowledgeBlockPlayback } from '@/fsd/widgets/knowledge-speech';
import type { useKnowledgePageActions } from '../hooks/use-knowledge-page-actions';

export function workingContentProposalContext(
    actions: ReturnType<typeof useKnowledgePageActions>,
    playback: ReturnType<typeof useKnowledgeBlockPlayback>,
) {
    const { state, draft } = actions;
    async function proposalApplied() {
        await state.reload({ throwOnError: true });
    }

    const referenceCatalog = draft
        ? knowledgeBlockReferences(draft.content.body.document)
        : [];

    return draft
        ? {
              disabled: actions.busy !== null,
              branchId: draft.branchId,
              branchVersion: draft.version,
              workingDocument: draft.content.body.document,
              getBlockLabel: (blockId: string) =>
                  referenceCatalog.find((item) => item.id === blockId)?.title,
              appendPreparedVocabulary: (
                  block: Extract<LearningBlock, { type: 'vocabulary' }>,
              ) => actions.editor.current?.appendLearningBlock(block) ?? false,
              beforeApply: state.flush,
              refreshLessonDraft: proposalApplied,
              captureInsertion: () =>
                  actions.editor.current?.captureBlockInsertion() ?? null,
              onApplied: proposalApplied,
              onApplyingChange: actions.setProposalApplying,
              getPlayback: (proposal: KnowledgeContentProposal) =>
                  playback.options(async () => ({
                      origin: {
                          kind: 'proposal',
                          conversationId: proposal.conversationId,
                          proposalId: proposal.id,
                      },
                      blocks: contentProposalBlocks(proposal),
                  })),
          }
        : undefined;
}
