import type { KnowledgeContentProposal } from '@languon/contracts';
import type { contentProposalLabels } from './content-proposal-labels';

export function lessonPartKindLabels(
    labels: ReturnType<typeof contentProposalLabels>,
) {
    return {
        prose: labels.reading,
        audio: labels.listening,
        exercises: labels.exercises,
        grammar: labels.grammar,
        vocabulary: labels.vocabulary,
        'bilingual-text': labels.bilingualText,
    };
}

export function buildSections(proposal: KnowledgeContentProposal) {
    const nodes = proposal.body.document.content ?? [];
    const sourceBlocks = nodes.flatMap((node) => node.attrs?.block ?? []);
    const dependencies = [...sourceBlocks, ...(proposal.dependencies ?? [])];

    const sections = (proposal.lessonParts ?? []).map((part) => {
        const content = nodes.slice(
            part.startIndex,
            part.startIndex + part.nodeCount,
        );
        const ownIds = new Set(content.map((node) => node.attrs?.block?.id));

        const includesSource = content.some(({ attrs }) => {
            const block = attrs?.block;

            return (
                block?.type === 'exercise' &&
                (block.source ||
                    block.group?.parentBlockId ||
                    block.semantics?.sources.some(
                        (source) =>
                            source.kind !== 'text-selection' &&
                            source.origin.kind === 'block',
                    ))
            );
        });

        return {
            ...part,
            includesSource,
            body: {
                ...proposal.body,
                document: { ...proposal.body.document, content },
            },
            dependencies: dependencies.filter((block) => !ownIds.has(block.id)),
        };
    });

    const dependenciesBody = {
        ...proposal.body,
        document: {
            ...proposal.body.document,
            content: (proposal.dependencies ?? []).map((block) => ({
                type: 'learningBlock' as const,
                attrs: { block },
            })),
        },
    };

    return { sections, sourceBlocks, dependenciesBody };
}
