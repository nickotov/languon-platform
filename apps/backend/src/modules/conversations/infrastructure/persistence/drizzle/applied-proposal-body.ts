import {
    KnowledgeBodySchema,
    type KnowledgeBody,
    type LessonPart,
} from '@languon/contracts';
import type { conversationContentProposalsTable } from './conversation-content-proposal-schema';
import {
    blockContentHash,
    copiedProposalIdentity,
    findProposalBlock,
    freshProposalBlocks,
    replaceProposalBlock,
} from './block-proposal-content';
import { insertProposalBlocks } from './block-proposal-insertion';
import { lessonCopyNodes } from './lesson-copy-nodes';
import { proposalBlocks, withProposalBlocks } from './content-proposal-view';
import { conflict } from './conversation-persistence-context';

/** Apply a specific immutable proposal version to the locked branch body. */
export function appliedProposalBody(
    proposal: typeof conversationContentProposalsTable.$inferSelect,
    currentBody: KnowledgeBody,
    mode: 'proposal' | 'add-separately',
    insertionPosition: number | undefined,
    parts: LessonPart[] | undefined,
    copyScope?: string,
) {
    const targetId =
        proposal.targetBlockId ??
        (proposal.parentBlock &&
        findProposalBlock(currentBody.document, proposal.parentBlock.blockId)
            ? proposal.parentBlock.blockId
            : undefined);
    const isUpdate = Boolean(targetId && proposal.targetSnapshot);

    if (mode === 'proposal') {
        for (const captured of proposal.dependencySnapshots) {
            const current = findProposalBlock(
                currentBody.document,
                captured.id,
            );

            if (
                !current ||
                blockContentHash(current) !== blockContentHash(captured)
            ) {
                throw conflict(
                    'The source passage changed. Request a new proposal or add it separately with its captured source.',
                );
            }
        }
    }

    let document: unknown;

    const blocks = proposalBlocks(proposal.body);
    if (parts && mode !== 'add-separately' && !isUpdate) {
        const current = currentBody.document;
        const nodes = lessonCopyNodes(proposal, parts, current);

        document = {
            ...current,
            content: [...(current.content ?? []), ...nodes],
        };
    } else if (isUpdate && mode === 'proposal') {
        const current = findProposalBlock(currentBody.document, targetId!);

        if (
            !current ||
            blockContentHash(current) !==
                blockContentHash(proposal.targetSnapshot!)
        ) {
            throw conflict(
                'The target block changed. Request a new proposal or add it separately.',
            );
        }

        const replacement = blocks[0]!;
        if (current.type !== replacement.type || blocks.length !== 1) {
            throw conflict('An update must keep the existing block type.');
        }

        document = replaceProposalBlock(currentBody.document, current.id, {
            ...replacement,
            id: current.id,
        });
    } else {
        const sources =
            mode === 'add-separately' ? proposal.dependencySnapshots : [];
        const added =
            mode === 'add-separately'
                ? freshProposalBlocks(
                      [...sources, ...blocks],
                      new Map(),
                      copyScope
                          ? (id) => copiedProposalIdentity(copyScope, id)
                          : undefined,
                  )
                : blocks;

        const mixed = proposal.body.document.content?.some(
            (node) => node.type !== 'learningBlock',
        );

        if (mode === 'add-separately' && mixed) {
            throw conflict(
                'Mixed content must be inserted as the complete proposal.',
            );
        }

        const appliedBody = withProposalBlocks(
            proposal.body,
            added.slice(sources.length),
        );

        document =
            insertionPosition !== undefined
                ? insertProposalBlocks(
                      currentBody.document,
                      added,
                      insertionPosition,
                  )
                : {
                      ...currentBody.document,
                      content: [
                          ...(currentBody.document.content ?? []),
                          ...added.slice(0, sources.length).map((block) => ({
                              type: 'learningBlock',
                              attrs: { block },
                          })),
                          ...(appliedBody.document.content ?? []),
                      ],
                  };
    }

    return KnowledgeBodySchema.parse({ schemaVersion: 2, document });
}
