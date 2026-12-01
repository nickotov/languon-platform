import type {
    GenerationPlan,
    GenerationTaskInput,
    LearningContentProposalInput,
} from '@languon/contracts';
import type { GenerationSourceSnapshot } from './ports/generation-run';

/** Exact captured text that a bilingual task must preserve in its source segments. */
export function generationTaskCapturedText(
    inputs: readonly GenerationTaskInput[],
    sources: readonly GenerationSourceSnapshot[],
): string {
    return inputs
        .flatMap((input) =>
            input.kind === 'source'
                ? sources
                      .filter((source) => source.sourceId === input.sourceId)
                      .flatMap((source) => [
                          ...(source.selection ? [source.selection.text] : []),
                          ...(source.providedText
                              ? [source.providedText.text]
                              : []),
                          ...source.blocks.flatMap((block) =>
                              block.type === 'bilingual-text'
                                  ? block.segments.map(
                                        (segment) => segment.text,
                                    )
                                  : [],
                          ),
                      ])
                : [],
        )
        .join('\n');
}

/** A durable edit publishes only against the exact vocabulary version captured with its plan. */
export function generationProposalTarget(
    plan: GenerationPlan,
    sources: readonly GenerationSourceSnapshot[],
): Pick<LearningContentProposalInput, 'parentBlock' | 'targetBlockId'> {
    const task = plan.tasks.find(
        (item) => item.kind === 'vocabulary' && item.vocabularyEdit,
    );

    if (!task) {
        return {};
    }

    const input = task.inputs[0];
    const source =
        input?.kind === 'source'
            ? sources.find((item) => item.sourceId === input.sourceId)
            : undefined;
    const block = source?.blocks[0];
    if (
        plan.tasks.length !== 1 ||
        !source ||
        source.blocks.length !== 1 ||
        block?.type !== 'vocabulary'
    ) {
        throw new Error(
            'The translation needs its original frozen vocabulary target.',
        );
    }

    return source.proposalId
        ? { parentBlock: { proposalId: source.proposalId, blockId: block.id } }
        : { targetBlockId: block.id };
}
