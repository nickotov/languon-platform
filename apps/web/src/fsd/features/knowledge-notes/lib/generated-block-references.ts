import type { KnowledgeContentProposal } from '@languon/contracts';
import type { Locale } from '@/fsd/shared/i18n';
import {
    knowledgeBlockReferences,
    type KnowledgeBlockReference,
} from './knowledge-block-references';

export type GeneratedBlockReference = KnowledgeBlockReference & {
    proposalId: string;
    versionLabel: string;
    hasVersions: boolean;
};

/** Creation time stays stable even when an ancestor is outside the loaded history. */
export function generatedBlockReferences(
    proposals: KnowledgeContentProposal[],
    branchId: string,
    locale: Locale,
) {
    const formatter = new Intl.DateTimeFormat(locale, {
        dateStyle: 'medium',
        timeStyle: 'medium',
    });
    const sameBranch = proposals.filter((item) => item.branchId === branchId);
    const parents = new Set(
        sameBranch.flatMap((item) =>
            item.parentBlock
                ? [item.parentBlock.proposalId + '/' + item.parentBlock.blockId]
                : [],
        ),
    );

    return sameBranch
        .toSorted((a, b) => b.createdAt.localeCompare(a.createdAt))
        .flatMap((proposal) => {
            const versionLabel = formatter.format(new Date(proposal.createdAt));

            return knowledgeBlockReferences(proposal.body.document).map(
                (block) => ({
                    ...block,
                    proposalId: proposal.id,
                    versionLabel,
                    hasVersions:
                        Boolean(proposal.parentBlock) ||
                        parents.has(proposal.id + '/' + block.id),
                }),
            );
        });
}
