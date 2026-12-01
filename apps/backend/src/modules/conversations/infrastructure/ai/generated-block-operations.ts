import type {
    LearningBlock,
    LearningContentProposalInput,
} from '@languon/contracts';
import type { TutorRunInput } from '../../application/ports/tutor-runner';
import type { BlockOperationsPlan } from '../../application/tutor-request-contract';
import { executeBlockOperations } from '../../application/block-operation-scheduler';
import { blockOperationProgress } from '../../application/block-operation-presentation';
import { ConversationError } from '../../domain/conversation';
import { GenerationExecutionFailure } from '../../application/generation-failure';
import { readFrozenLearningBlocks } from '../../application/tutor-request-sources';
import { tutorMessageModelContent } from '../../application/tutor-message-context';
import { normalizeLearningContentDefaults } from '../../application/learning-content-presentation';
import { resolveTaskExplanationLanguages } from '../../application/task-explanation-language';
import type { LearningContentTask } from '../../application/learning-content-contract';
import { executeLearningBlockOperation } from './learning-block-operations';
import { createLearningContentAuthoring } from './learning-content-authoring';
import { publishLearningProposal } from './learning-content-operations';
import { createGenerationPlan, bodyBlocks } from './learning-generation-plan';
import { executePreparedGeneration } from './learning-generation-execution';
import {
    generateTutorObject,
    structuredResponseReader,
} from './tutor-request-agents';

type Operation = BlockOperationsPlan['operations'][number];
type Source = Operation['sources'][number];
type FrozenBlock = { block: LearningBlock; proposalId?: string };
type Output = { proposalId: string; blocks: LearningBlock[] };
type Runtime = Pick<
    Parameters<typeof executeLearningBlockOperation>[0],
    'input' | 'agents' | 'validation' | 'readBudget' | 'signal'
>;
export class BlockSelectionRequired extends Error {}

function sourceKey(source: Source) {
    return source.kind === 'draft'
        ? source.blockId
        : source.proposalId + '/' + source.blockId;
}

async function resolveOperationSources(
    input: TutorRunInput,
    operations: Operation[],
) {
    const message = tutorMessageModelContent(input.message);
    const draftIds = new Set(
        Array.isArray(message.blockReferences) ? message.blockReferences : [],
    );
    const explicit = new Set(
        (Array.isArray(message.promptMentions)
            ? message.promptMentions
            : []
        ).flatMap((m) =>
            m.kind === 'proposal-block' ? [m.proposalId + '/' + m.blockId] : [],
        ),
    );
    const generated = input.proposalBlocks ?? [];
    const selected = new Map<string, FrozenBlock>();
    const local = new Set<string>();
    const updates = new Set<string>();
    const normalizedMessage = input.message.content
        .normalize('NFKC')
        .toLocaleLowerCase();

    for (const op of operations) {
        if (
            op.kind !== 'create' &&
            !(op.sources.length === 1 && op.dependsOn.length === 0) &&
            !(op.sources.length === 0 && op.dependsOn.length === 1)
        ) {
            throw new BlockSelectionRequired();
        }

        if (op.kind !== 'create' && op.sources.length) {
            const target = sourceKey(op.sources[0]!);
            if (updates.has(target)) {
                throw new BlockSelectionRequired();
            }

            updates.add(target);
        }

        if (
            new Set(op.sources.map((source) => source.blockId)).size !==
            op.sources.length
        ) {
            throw new BlockSelectionRequired();
        }

        for (const source of op.sources) {
            if (source.kind === 'draft') {
                if (!draftIds.has(source.blockId)) {
                    throw new BlockSelectionRequired();
                }

                local.add(source.blockId);
                continue;
            }

            const key = sourceKey(source);
            const match = generated.find(
                (row) =>
                    row.proposalId === source.proposalId &&
                    row.block.id === source.blockId,
            );

            if (
                !match ||
                ((explicit.size || draftIds.size) && !explicit.has(key))
            ) {
                throw new BlockSelectionRequired();
            }

            if (
                !explicit.size &&
                generated.filter((row) => row.block.type === match.block.type)
                    .length > 1
            ) {
                const named = generated.filter(
                    (row) =>
                        row.block.type === match.block.type &&
                        row.block.title &&
                        normalizedMessage.includes(
                            row.block.title
                                .normalize('NFKC')
                                .toLocaleLowerCase(),
                        ),
                );

                if (named.length !== 1 || named[0] !== match) {
                    throw new BlockSelectionRequired();
                }
            }

            selected.set(key, match);
        }
    }

    if ((explicit.size || draftIds.size) && !selected.size && !local.size) {
        throw new BlockSelectionRequired();
    }

    if (local.size) {
        const ids = [...local];
        const blocks = input.readSelectedDraftBlocks
            ? input.readSelectedDraftBlocks(ids)
            : await readFrozenLearningBlocks(input, ids);

        for (const block of blocks) {
            selected.set(block.id, { block });
        }
    }

    for (const op of operations) {
        if (op.sources.some((s) => !selected.has(sourceKey(s)))) {
            throw new BlockSelectionRequired();
        }

        if (
            op.kind === 'translate-vocabulary' &&
            op.sources.length &&
            selected.get(sourceKey(op.sources[0]!))?.block.type !== 'vocabulary'
        ) {
            throw new BlockSelectionRequired();
        }
    }

    return selected;
}

function prepareTask(
    op: Exclude<Operation, { kind: 'revise-block' }>,
    sources: FrozenBlock[],
    plan: BlockOperationsPlan,
    input: TutorRunInput,
) {
    const first = sources[0]?.block;
    let task: LearningContentTask;
    if (op.kind === 'translate-vocabulary') {
        if (first?.type !== 'vocabulary') {
            throw new BlockSelectionRequired();
        }

        task = {
            id: op.id,
            kind: 'vocabulary',
            instruction: op.instruction,
            vocabularyEdit: 'translate',
            language: first.language,
            translationLanguage: op.translationLanguage,
            count: first.entries.length,
            source: sources[0]!.proposalId
                ? {
                      kind: 'proposal',
                      proposalId: sources[0]!.proposalId,
                      blockId: first.id,
                  }
                : { kind: 'editor', blockId: first.id },
        };
    } else {
        // The entire frozen material is supplied through taskSources. A dictionary
        // used to ground a quiz does not imply a question covering every entry.
        const firstSource = sources[0];
        task = {
            ...op.task,
            id: op.id,
            ...(first &&
                'language' in first &&
                !op.task.language && { language: first.language }),
            ...(firstSource &&
                op.task.kind === 'exercises' && {
                    source: firstSource.proposalId
                        ? {
                              kind: 'proposal',
                              proposalId: firstSource.proposalId,
                              blockId: firstSource.block.id,
                          }
                        : { kind: 'editor', blockId: firstSource.block.id },
                }),
        };
    }

    const normalized = normalizeLearningContentDefaults(
        resolveTaskExplanationLanguages(
            { tasks: [task] },
            {
                ...(plan.explanationLanguageOverrides && {
                    overrides: plan.explanationLanguageOverrides,
                }),
                learnerMessages: [input.message.content],
            },
        ).brief,
    );
    const context = {
        blocks: sources.map((s) => s.block),
        proposalIds: new Map(
            sources.flatMap((s) =>
                s.proposalId ? [[s.block.id, s.proposalId] as const] : [],
            ),
        ),
    };

    return { brief: normalized.brief, contexts: new Map([[op.id, context]]) };
}

async function executeOperation(
    runtime: Runtime,
    plan: BlockOperationsPlan,
    op: Operation,
    materials: FrozenBlock[],
): Promise<Output> {
    const { input, agents, signal, validation, readBudget } = runtime;
    if (
        new Set(materials.map((source) => source.block.id)).size !==
        materials.length
    ) {
        throw new GenerationExecutionFailure({
            code: 'content-invalid',
            taskId: op.id,
            invariant: 'source-prerequisite',
        });
    }

    const target = op.kind !== 'create' ? materials[0] : undefined;
    if (
        op.kind !== 'create' &&
        (materials.length !== 1 ||
            (op.kind === 'translate-vocabulary' &&
                target?.block.type !== 'vocabulary'))
    ) {
        throw new GenerationExecutionFailure({
            code: 'content-invalid',
            taskId: op.id,
            invariant: 'source-prerequisite',
        });
    }

    let output: Output | undefined;
    const publish: NonNullable<TutorRunInput['onContentProposal']> = async (
        proposal,
        ids,
    ) => {
        const sourceBlocks = materials.flatMap((m) =>
            m.proposalId
                ? [
                      {
                          proposalId: m.proposalId,
                          blockId: m.block.id,
                      },
                  ]
                : [],
        );
        const write: LearningContentProposalInput = {
            body: proposal.body,
            operationId: op.id,
            ...(op.kind === 'create' &&
                sourceBlocks.length && { sourceBlocks }),
            ...(target &&
                (target.proposalId
                    ? {
                          parentBlock: {
                              proposalId: target.proposalId,
                              blockId: target.block.id,
                          },
                      }
                    : { targetBlockId: target.block.id })),
        };
        const result = await input.onContentProposal!(write, ids);
        const published = input.readContentProposal
            ? await input.readContentProposal(result.id)
            : undefined;

        output = {
            proposalId: result.id,
            blocks: bodyBlocks(published?.body ?? proposal.body),
        };

        return result;
    };

    if (op.kind === 'revise-block') {
        await executeLearningBlockOperation({
            ...runtime,
            input: { ...input, onContentProposal: publish },
            resolvedTarget: target!,
            resolution: {
                kind: 'revise-blocks',
                sourceBlockIds: [target!.block.id],
                instruction: op.instruction,
            },
        });
    } else {
        const { brief, contexts } = prepareTask(op, materials, plan, input);
        const author = createLearningContentAuthoring({
            taskSources: contexts,
            authorizedSources: materials
                .filter((m) => !m.proposalId)
                .map((m) => m.block),
            ...(readBudget && { readBudget }),
            ...(validation && {
                trackValidatedCalls: true,
                onCallRejected: (id) => validation.rejectStructuredCall(id),
            }),
            generate: (call) => {
                const work = () =>
                    generateTutorObject({
                        agent: agents.learningContentAuthor,
                        prompt: call.prompt,
                        schema: call.schema,
                        signal: call.signal,
                        operationId:
                            input.operationId + ':' + call.validationId,
                        maxOutputTokens: call.maxOutputTokens,
                        completedResponse: structuredResponseReader(
                            validation,
                            call.validationId,
                        ),
                    });

                return validation
                    ? validation.withStructuredValidation(
                          call.validationId,
                          work,
                      )
                    : work();
            },
        });
        const result = await author.generate(brief, signal);
        if (result.status !== 'ready') {
            if (
                result.status === 'failed' &&
                result.reason === 'invalid-output'
            ) {
                throw new GenerationExecutionFailure(
                    result.diagnostic ?? { code: 'schema-invalid' },
                );
            }

            if (
                result.status === 'paused' ||
                (result.status === 'unsupported' &&
                    result.code === 'output-capacity')
            ) {
                throw new ConversationError(
                    'generation_scope_change',
                    'The remaining operation requires additional generation capacity.',
                );
            }

            throw new GenerationExecutionFailure({
                code: 'content-invalid',
                taskId: op.id,
            });
        }

        await publishLearningProposal(
            {
                publish,
                signal,
                ...(input.onTool && { onTool: input.onTool }),
            },
            result.proposal,
            result.summary,
            result.validatedCallIds,
        );
    }

    if (!output) {
        throw new Error('The block operation produced no proposal.');
    }

    return output;
}

export async function executeGeneratedBlockPlan(
    runtime: Runtime,
    plan: BlockOperationsPlan,
) {
    const { input, agents, signal, validation, readBudget } = runtime;
    if (
        !input.canProposeBlocks ||
        input.readOnlySource ||
        !input.onContentProposal
    ) {
        throw new ConversationError(
            'read_only_source',
            'This conversation cannot publish learning proposals.',
        );
    }

    const sources = await resolveOperationSources(input, plan.operations);
    const solo = plan.operations.length === 1 && plan.operations[0];
    if (
        solo &&
        solo.kind === 'translate-vocabulary' &&
        solo.sources.length === 1 &&
        input.onGenerationStart
    ) {
        const { brief, contexts } = prepareTask(
            solo,
            [sources.get(sourceKey(solo.sources[0]!))!],
            plan,
            input,
        );
        const executable = createGenerationPlan(
            brief,
            contexts,
            plan.replyLanguage,
        );
        const run = await input.onGenerationStart(
            executable.plan,
            executable.sources,
        );

        return {
            stage: await executePreparedGeneration(
                input,
                agents,
                signal,
                run,
                readBudget,
                validation,
                'created-in-stage',
            ),
        };
    }

    const completed = new Map<string, Output>(
        (input.completedBlockOperations ?? []).map((item) => [
            item.operationId,
            item,
        ]),
    );
    const ready = new Set(completed.keys());
    const failed = new Set<string>();
    const outcomes = await executeBlockOperations({
        operations: plan.operations,
        completed,
        signal,
        canContinueAfter: (error) =>
            error instanceof GenerationExecutionFailure &&
            ['schema-invalid', 'content-invalid', 'output-limit'].includes(
                error.generationFailure.code,
            ),
        execute: async (op, previous) => {
            try {
                const materials = [
                    ...op.sources.map((s) => sources.get(sourceKey(s))!),
                    ...op.dependsOn.flatMap((id) => {
                        const output = previous.get(id)!;

                        return output.blocks.map((block) => ({
                            block,
                            proposalId: output.proposalId,
                        }));
                    }),
                ];
                const output = await executeOperation(
                    runtime,
                    plan,
                    op,
                    materials,
                );

                ready.add(op.id);

                return output;
            } catch (error) {
                failed.add(op.id);

                throw error;
            }
        },
    }).catch(async (error: unknown) => {
        if (
            !signal.aborted &&
            error instanceof ConversationError &&
            ['generation_scope_change', 'credits_exhausted'].includes(
                error.code,
            )
        ) {
            await input.onDelta({
                messageId: input.operationId,
                text: blockOperationProgress(plan, ready, failed),
            });
        }

        throw error;
    });

    if (outcomes.failed.length || outcomes.skipped.length) {
        await input.onDelta({
            messageId: input.operationId,
            text: blockOperationProgress(plan, ready, failed),
        });

        throw new GenerationExecutionFailure({
            code: 'schema-invalid',
            phase: 'validation',
        });
    }

    return { outputs: [...outcomes.completed.values()] };
}
