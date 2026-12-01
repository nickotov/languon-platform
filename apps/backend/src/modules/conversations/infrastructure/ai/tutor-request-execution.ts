import {
    isVocabularyCapacityReply,
    learningContentLimitationCopy,
} from '../../application/learning-content-limitations';
import {
    honorExplicitVocabularyCount,
    vocabularyListsQuestion,
} from '../../application/explicit-vocabulary-count';
import { resolveListeningReading } from './listening-reading-source';
import {
    ConversationError,
    LessonAllowanceExceededError,
} from '../../domain/conversation';
import { isAllowanceFollowup } from '../../application/pending-allowance-followup';
import {
    learningAllowanceCopy,
    learningAllowanceStatus,
    learningRunStatus,
    isLearningAllowanceReply,
} from '../../application/learning-allowance-copy';
import { createGenerationPlan, bodyBlocks } from './learning-generation-plan';
import {
    executePreparedGeneration,
    proposeGenerationRevision,
    type StructuredCallValidation,
} from './learning-generation-execution';
import { resolveTaskExplanationLanguages } from '../../application/task-explanation-language';
import { prepareNamedExerciseBrief } from './exercise-authoring-context';
import type { PreparedTutorHistory } from '../../application/ports/tutor-runner';
import {
    createLearningContentOperations,
    type LearningContentReceipt,
} from './learning-content-operations';
import {
    executeGeneratedBlockPlan,
    BlockSelectionRequired,
} from './generated-block-operations';
import { blockSelectionQuestion } from '../../application/block-operation-presentation';
import { executeLearningBlockOperation } from './learning-block-operations';
import { learningProposalReadyPresentation } from '../../application/learning-content-presentation';
import type { LearningContentExecutionBudget } from '../../application/learning-content-batches';
import { serializeLearningContentBrief } from '../../application/learning-content-transport';
import {
    frozenTutorTextSources,
    mergePendingLearningContentBrief,
    groundLearningContentBrief,
} from '../../application/tutor-request-sources';
import {
    describeLearningProposal,
    loadLearningProposalCatalog,
    proposalSelectionNeedsClarification,
} from './tutor-request-proposals';
import {
    normalizeLearningContentDefaults,
    presentationLanguage,
    learningContentPresentation,
} from '../../application/learning-content-presentation';
import { resolvePendingVocabularyCount } from '../../application/pending-vocabulary-count';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { GenerationExecutionFailure } from '../../application/generation-failure';
import { schemaFailureDiagnostic } from './structured-output-diagnostics';
import { ExerciseGenerationRequestSchema } from '@languon/contracts';
import { tutorMessageModelContent } from '../../application/tutor-message-context';
import {
    applyBlockExerciseMentions,
    applyExerciseMentionChoices,
} from '../../application/exercise-mention-resolution';
import { ConversationPromptMentionsSchema } from '@languon/contracts';
import { applyExercisePickerChoices } from '../../application/exercise-picker-resolution';
import {
    resolveExerciseSourceContexts,
    restorePendingExerciseSources,
    storePendingExerciseSources,
    exerciseGroundingSources,
} from './exercise-source-resolution';
import {
    learningContentCapabilities,
    learningContentRequirements,
    type LearningContentBrief,
} from '../../application/learning-content-contract';
import {
    BlockOperationsPlanSchema,
    blockOperationsMemoryPrefix,
    TutorRequestResolutionSchema,
    TutorRequestStateSchema,
    tutorRequestStateKey,
} from '../../application/tutor-request-contract';
import {
    buildTutorPlannerPrompt,
    tutorPlannerSchema,
    projectTutorPendingBrief,
    readTutorPlannerState,
} from '../../application/tutor-planner-prompt';
import type { TutorRunInput } from '../../application/ports/tutor-runner';
import { createLearningContentAuthoring } from './learning-content-authoring';
import {
    structuredResponseReader,
    generateTutorObject,
    TutorStructuredOutputError,
    type createTutorRequestAgents,
} from './tutor-request-agents';

type RequestAgents = ReturnType<typeof createTutorRequestAgents>;

/** Only a previously host-grounded pending brief may retain descriptor source text. */
function sanitizeSourcePatch(
    brief: LearningContentBrief,
    pending: LearningContentBrief | null,
): LearningContentBrief {
    return {
        tasks: brief.tasks.map((task) => {
            const previous = pending?.tasks.find((item) => item.id === task.id);
            if (!task.source && !previous?.source && !previous?.sourceText) {
                return task;
            }

            const { sourceText: _untrustedText, ...requirements } = task;

            return requirements;
        }),
    };
}

/** Returns null for ordinary streamed prose; all other paths complete without actor tool selection. */
export async function executeTutorRequest(
    input: TutorRunInput,
    agents: RequestAgents,
    signal: AbortSignal,
    readBudget: (() => LearningContentExecutionBudget) | undefined,
    history: PreparedTutorHistory,
    validation?: StructuredCallValidation,
) {
    if (input.generation?.purpose === 'revision') {
        return proposeGenerationRevision(
            input,
            agents,
            signal,
            input.generation,
            validation,
        );
    }

    if (input.generation?.purpose === 'generation') {
        return executePreparedGeneration(
            input,
            agents,
            signal,
            input.generation,
            readBudget,
            validation,
        );
    }

    const plannerSchema = tutorPlannerSchema(input);
    const pendingPlanningReceipts: string[] = [];
    const planCall = async (prompt: string, operationId: string) => {
        const id = randomUUID();
        const work = () =>
            generateTutorObject({
                agent: agents.tutorRequestResolver,
                prompt,
                schema: plannerSchema,
                completedResponse: structuredResponseReader(validation, id),
                signal,
                operationId,
                maxOutputTokens: 2048,
            });

        try {
            const parsed = plannerSchema.safeParse(
                await (validation
                    ? validation.withStructuredValidation(id, work)
                    : work()),
            );

            if (!parsed.success) {
                throw new GenerationExecutionFailure({
                    ...schemaFailureDiagnostic(parsed.error),
                    phase: 'validation',
                });
            }

            if (validation) {
                pendingPlanningReceipts.push(id);
            }

            return parsed.data;
        } catch (error) {
            await validation?.rejectStructuredCall(id);

            if (error instanceof TutorStructuredOutputError) {
                throw new GenerationExecutionFailure(error.diagnostic);
            }

            throw error;
        }
    };
    let plannerRepairUsed = false;
    const resolveRequest = async (prompt: string, operationId: string) => {
        try {
            return await planCall(prompt, operationId);
        } catch (error) {
            signal.throwIfAborted();
            if (
                !(error instanceof GenerationExecutionFailure) ||
                error.generationFailure.code !== 'schema-invalid' ||
                plannerRepairUsed
            ) {
                throw error;
            }

            const remaining = readBudget?.();
            if (
                remaining &&
                (remaining.remainingCalls < 1 ||
                    remaining.remainingOutputTokens < 1 ||
                    remaining.remainingTimeMs === 0)
            ) {
                throw error;
            }

            // One fresh plan under the same metered turn, with a separate receipt.
            // Only allowlisted schema paths from the rejected object reach the model.
            plannerRepairUsed = true;
            const correctedPrompt = JSON.stringify({
                ...JSON.parse(prompt),
                planCorrection: {
                    code: error.generationFailure.code,
                    paths: error.generationFailure.paths ?? [],
                    instruction:
                        'Your previous plan did not match the response schema. Resolve the original request again. Return a single valid plan with the required fields for its kind. Do not generate the learning material.',
                },
            });

            return planCall(correctedPrompt, operationId + ':repair');
        }
    };
    const stored = await input.memory.readState(tutorRequestStateKey);
    const state = readTutorPlannerState(stored);
    const loaded = await loadLearningProposalCatalog(input, state);
    state.proposals = loaded.catalog;
    const frozenSources = frozenTutorTextSources(input);
    const messageContent = tutorMessageModelContent(input.message);
    const choices = messageContent.exerciseRequest;
    const exerciseRequest =
        choices === undefined
            ? undefined
            : ExerciseGenerationRequestSchema.parse(choices);
    const selectedReading = state.pendingReadingChoices?.find(
        (choice) => choice.label === input.message.content.trim(),
    );
    const mentionChoices = ConversationPromptMentionsSchema.parse(
        messageContent.promptMentions ?? [],
    );
    const mentionedSourceIds = z
        .array(z.uuid())
        .parse(messageContent.blockReferences ?? []);
    const saveState = async () => {
        const validationIds = [...pendingPlanningReceipts];
        await input.memory.writeState(
            {
                [tutorRequestStateKey]: {
                    ...state,
                    ...(!state.pending
                        ? {
                              pendingCapacityRefusal: undefined,
                              pendingAllowanceRefusal: undefined,
                              pendingVocabularyCountOffer: undefined,
                              pendingSources: undefined,
                              pendingProposalIds: undefined,
                              pendingReadingChoices: undefined,
                              pendingExplanationOverrides: undefined,
                          }
                        : {}),
                    pending: state.pending
                        ? JSON.parse(
                              serializeLearningContentBrief(state.pending),
                          )
                        : null,
                },
            },
            validationIds.length ? validationIds : undefined,
        );

        pendingPlanningReceipts.splice(0, validationIds.length);
    };
    const finishText = async (
        text: string,
        kind:
            | 'clarification'
            | 'limitation'
            | 'conversation'
            | 'generation'
            | 'revision',
        readingChoices?: string[],
        chooseBlock?: true,
    ) => {
        if (pendingPlanningReceipts.length) {
            await saveState();
        }

        signal.throwIfAborted();
        await input.onResponseMetadata?.({
            kind,
            documentUse: false,
            ...(readingChoices && { readingChoices }),
            ...(chooseBlock && { chooseBlock }),
        });

        await input.onDelta({ messageId: input.operationId, text });
        await input.memory.saveMessages([
            input.message,
            {
                id: randomUUID(),
                role: 'assistant',
                content: text,
                createdAt: new Date().toISOString(),
            },
        ]);

        return { text };
    };
    const plainMessage =
        !exerciseRequest &&
        !mentionChoices.length &&
        !mentionedSourceIds.length &&
        !frozenSources.selection &&
        !input.message.attachments?.length &&
        !input.message.editorTarget?.originalText;
    const lastReply =
        history.messages
            .findLast(
                (message) =>
                    message.role === 'assistant' && message.content.trim(),
            )
            ?.content.trim() ?? '';
    const previouslyRefused = Boolean(
        state.pending &&
        (state.pendingAllowanceRefusal ||
            state.pendingVocabularyCountOffer ||
            isLearningAllowanceReply(lastReply)),
    );
    const legacyCapacity = Boolean(
        state.pending &&
        (state.pendingCapacityRefusal || isVocabularyCapacityReply(lastReply)),
    );
    const showAllowanceStatus = async () => {
        if (legacyCapacity && !previouslyRefused) {
            state.pendingCapacityRefusal = true;
            await saveState();
            const language = presentationLanguage(
                input.preferences,
                input.message.content,
                state.replyLanguage,
            );

            return finishText(
                learningContentLimitationCopy(language, 'output-capacity'),
                'limitation',
            );
        }

        const latest = await input.readLatestGeneration?.();
        // Keep legacy refusals recoverable after a status reply replaces the old message.
        state.pendingAllowanceRefusal = true;
        await saveState();

        return finishText(
            learningAllowanceStatus(
                presentationLanguage(
                    input.preferences,
                    input.message.content,
                    state.replyLanguage,
                ),
                state.pendingVocabularyCountOffer,
                latest,
            ),
            'limitation',
        );
    };

    if (
        plainMessage &&
        (previouslyRefused || legacyCapacity) &&
        isAllowanceFollowup(input.message.content, state)
    ) {
        return showAllowanceStatus();
    }

    const countEdit = plainMessage
        ? resolvePendingVocabularyCount(state, input.message.content, history)
        : undefined;
    const continuedBrief =
        countEdit ?? (selectedReading ? state.pending : null);
    const operationPlanKey =
        blockOperationsMemoryPrefix +
        (input.blockOperationRequestId ?? input.message.id);
    const previousOperationPlan =
        input.completedBlockOperations === undefined
            ? undefined
            : BlockOperationsPlanSchema.safeParse(
                  await input.memory.readState(operationPlanKey),
              ).data;

    if (input.completedBlockOperations?.length && !previousOperationPlan) {
        throw new Error('The saved block operation plan is unavailable.');
    }

    const planned =
        previousOperationPlan ??
        (continuedBrief
            ? TutorRequestResolutionSchema.parse({
                  kind: 'generate',
                  replyLanguage: state.replyLanguage ?? 'en',
                  brief: continuedBrief,
                  continuesPending: Boolean(countEdit),
              })
            : await resolveRequest(
                  buildTutorPlannerPrompt(input, state, history),
                  `${input.operationId}:planning`,
              ));

    const resolvedMentions =
        planned.kind === 'block-operations'
            ? applyBlockExerciseMentions(planned, mentionChoices)
            : applyExerciseMentionChoices(
                  mentionChoices,
                  planned,
                  Boolean(frozenSources.selection) ||
                      mentionedSourceIds.length > 0,
                  exerciseRequest,
              );
    const resolution = exerciseRequest
        ? applyExercisePickerChoices(
              exerciseRequest,
              resolvedMentions,
              Boolean(frozenSources.selection),
              z
                  .array(z.uuid())
                  .parse(
                      tutorMessageModelContent(input.message).blockReferences ??
                          [],
                  ),
          )
        : resolvedMentions;

    const rejectOffScopePlanning = async () => {
        if (input.vocabularyPlanRequired) {
            for (const id of pendingPlanningReceipts) {
                await validation?.rejectStructuredCall(id);
            }

            pendingPlanningReceipts.length = 0;
        }
    };

    if (resolution.kind === 'generation-status') {
        await rejectOffScopePlanning();
        if (previouslyRefused || legacyCapacity) {
            return showAllowanceStatus();
        }

        const latest = await input.readLatestGeneration?.();

        return finishText(
            learningRunStatus(
                presentationLanguage(
                    input.preferences,
                    input.message.content,
                    state.replyLanguage ?? resolution.replyLanguage,
                ),
                latest,
            ),
            'conversation',
        );
    }

    state.pendingCapacityRefusal = undefined;
    state.pendingAllowanceRefusal = undefined;
    state.pendingReadingChoices = undefined;
    state.pendingVocabularyCountOffer = undefined;

    if (
        (resolution.kind === 'generate' || resolution.kind === 'clarify') &&
        state.pending
    ) {
        if (
            resolution.continuesPending === undefined &&
            resolution.brief.tasks.every((task) =>
                state.pending!.tasks.some((known) => known.id === task.id),
            )
        ) {
            resolution.continuesPending = true;
        }

        if (
            resolution.continuesPending &&
            state.replyLanguage &&
            !resolution.changesReplyLanguage
        ) {
            resolution.replyLanguage = state.replyLanguage;
        }
    }

    if (
        'replyLanguage' in resolution &&
        resolution.replyLanguage &&
        (!state.pending ||
            ('changesReplyLanguage' in resolution &&
                resolution.changesReplyLanguage))
    ) {
        state.replyLanguage = resolution.replyLanguage;
    }

    const explanationPolicy = (brief: LearningContentBrief) => {
        const normalized = resolveTaskExplanationLanguages(brief, {
            ...('continuesPending' in resolution &&
            resolution.continuesPending &&
            state.pendingExplanationOverrides
                ? { retained: state.pendingExplanationOverrides }
                : {}),
            ...('explanationLanguageOverrides' in resolution &&
            resolution.explanationLanguageOverrides
                ? { overrides: resolution.explanationLanguageOverrides }
                : {}),
            learnerMessages: [
                input.message.content,
                ...history.messages
                    .filter((message) => message.role === 'user')
                    .map((message) => message.content),
            ],
            ...(exerciseRequest?.explanationLanguage
                ? { exerciseChoice: exerciseRequest.explanationLanguage }
                : {}),
        });

        state.pendingExplanationOverrides = normalized.overrides.length
            ? normalized.overrides
            : undefined;

        return normalized.brief;
    };
    const clarifySourceSize = async () => {
        const questions = {
            en: 'Please choose a smaller vocabulary set, a shorter passage, or fewer source blocks, then send the exercise request again.',
            ru: 'Выберите меньший набор слов, более короткий отрывок или меньше исходных блоков, затем отправьте запрос упражнений заново.',
            fr: 'Choisissez un ensemble de mots plus petit, un passage plus court ou moins de blocs sources, puis renvoyez la demande d’exercices.',
            es: 'Elige un conjunto de palabras más pequeño, un pasaje más corto o menos bloques de origen y vuelve a enviar la solicitud.',
        };
        const replyLanguage =
            ('replyLanguage' in resolution
                ? resolution.replyLanguage
                : undefined) ??
            state.replyLanguage ??
            input.preferences.replyLanguage;
        const locale = replyLanguage.split('-')[0] as keyof typeof questions;
        state.pending = null;
        delete state.pendingSources;
        await saveState();

        return finishText(questions[locale] ?? questions.en, 'clarification');
    };

    async function rememberReceipt(
        receipt: LearningContentReceipt,
        summary: string,
    ) {
        const ordinal =
            Math.max(0, ...state.proposals.map((item) => item.ordinal ?? 0)) +
            1;
        const canonical = input.readContentProposal
            ? await input.readContentProposal(receipt.proposalId)
            : undefined;
        const descriptor = canonical
            ? describeLearningProposal(
                  canonical.id,
                  bodyBlocks(canonical.body),
                  summary,
                  ordinal,
              )
            : {
                  id: receipt.proposalId,
                  summary,
                  ordinal,
                  kinds: [...new Set(receipt.content.map((item) => item.kind))],
                  titles: receipt.content
                      .flatMap((item) => (item.title ? [item.title] : []))
                      .slice(0, 8),
              };

        state.proposals = [...state.proposals, descriptor].slice(-8);
    }

    const clarifyVocabularyPlan = async () => {
        await rejectOffScopePlanning();
        state.pending = null;
        await saveState();

        return finishText(
            vocabularyListsQuestion(
                presentationLanguage(
                    input.preferences,
                    input.message.content,
                    'replyLanguage' in resolution
                        ? resolution.replyLanguage
                        : state.replyLanguage,
                ),
            ),
            'clarification',
        );
    };

    // The larger wallet reservation was authorized only for this vocabulary
    // request. A mistaken planner classification cannot fund another operation.
    if (
        input.vocabularyPlanRequired &&
        (resolution.kind === 'answer' ||
            resolution.kind === 'copy' ||
            resolution.kind === 'revise-blocks' ||
            resolution.kind === 'revise')
    ) {
        return clarifyVocabularyPlan();
    }

    if (resolution.kind === 'choose-block') {
        return finishText(
            resolution.question,
            'clarification',
            undefined,
            true,
        );
    }

    if (resolution.kind === 'block-operations') {
        if (
            input.vocabularyPlanRequired &&
            !(
                resolution.operations.length === 1 &&
                resolution.operations[0]?.kind === 'translate-vocabulary'
            )
        ) {
            return clarifyVocabularyPlan();
        }

        try {
            await input.memory.writeState(
                { [operationPlanKey]: resolution },
                pendingPlanningReceipts.splice(0),
            );

            const result = await executeGeneratedBlockPlan(
                { input, agents, signal, readBudget, validation },
                resolution,
            );

            if ('stage' in result && result.stage) {
                return result.stage;
            }

            state.pending = null;
            for (const output of result.outputs ?? []) {
                state.proposals = [
                    ...state.proposals.filter(
                        (p) => p.id !== output.proposalId,
                    ),
                    describeLearningProposal(
                        output.proposalId,
                        output.blocks,
                        'Learning block proposal',
                        Math.max(
                            0,
                            ...state.proposals.map((p) => p.ordinal ?? 0),
                        ) + 1,
                    ),
                ].slice(-8);
            }

            await saveState();

            return finishText(
                learningProposalReadyPresentation({
                    preferences: input.preferences,
                    message: input.message.content,
                    replyLanguage: resolution.replyLanguage,
                }),
                'revision',
            );
        } catch (error) {
            if (!(error instanceof BlockSelectionRequired)) {
                throw error;
            }

            return finishText(
                blockSelectionQuestion(resolution.replyLanguage),
                'clarification',
                undefined,
                true,
            );
        }
    }

    // Only the operation compiler may bind a translation patch to a frozen source.
    if (
        'brief' in resolution &&
        resolution.brief.tasks.some((task) => task.vocabularyEdit)
    ) {
        return clarifyVocabularyPlan();
    }

    if (resolution.kind === 'answer') {
        if (pendingPlanningReceipts.length) {
            await saveState();
        }

        await input.onResponseMetadata?.({
            kind: resolution.purpose,
            documentUse:
                resolution.purpose === 'learning-explanation' &&
                resolution.documentUse,
        });

        return { stream: 'prose' as const, purpose: resolution.purpose };
    }

    if (
        resolution.kind === 'copy' ||
        resolution.kind === 'revise-blocks' ||
        resolution.kind === 'revise'
    ) {
        const receipts = await executeLearningBlockOperation({
            input,
            resolution,
            agents,
            signal,
            readBudget,
            validation,
        });

        state.pending = null;
        for (const receipt of receipts) {
            await rememberReceipt(receipt, receipt.summary);
        }

        await saveState();

        return finishText(
            learningProposalReadyPresentation({
                preferences: input.preferences,
                message: input.message.content,
                replyLanguage: resolution.replyLanguage,
            }),
            'revision',
        );
    }

    if (resolution.kind === 'clarify') {
        const extracted = sanitizeSourcePatch(
            resolution.brief,
            resolution.continuesPending ? state.pending : null,
        );
        const pending = explanationPolicy(
            resolution.continuesPending
                ? mergePendingLearningContentBrief(state.pending, extracted)
                : extracted,
        );

        if (
            input.vocabularyPlanRequired &&
            (pending.tasks.length !== 1 ||
                pending.tasks[0]?.kind !== 'vocabulary')
        ) {
            return clarifyVocabularyPlan();
        }

        let preserved:
            ReturnType<typeof restorePendingExerciseSources> | undefined;

        try {
            preserved = resolution.continuesPending
                ? restorePendingExerciseSources(state, pending)
                : new Map();

            const contexts = new Map(preserved);

            await resolveExerciseSourceContexts(
                input,
                pending,
                loaded.blocks,
                contexts,
            );

            state.pending = groundLearningContentBrief(
                pending,
                frozenSources,
                loaded.blocks,
                [],
                exerciseGroundingSources(contexts),
            );

            const captured =
                TutorRequestStateSchema.shape.pendingSources.safeParse(
                    storePendingExerciseSources(contexts),
                );

            if (!captured.success) {
                return clarifySourceSize();
            }

            state.pendingSources = captured.data;
        } catch {
            // Unavailable sources stay unresolved rather than storing model-invented text.
            state.pending = pending;
            state.pendingSources = preserved?.size
                ? TutorRequestStateSchema.shape.pendingSources.parse(
                      storePendingExerciseSources(preserved),
                  )
                : undefined;
        }

        state.pendingProposalIds =
            resolution.continuesPending &&
            pending.tasks.some((task) => !task.source)
                ? state.pendingProposalIds
                : undefined;

        await saveState();

        return finishText(resolution.question, 'clarification');
    }

    if (resolution.kind === 'abandon' || resolution.kind === 'unsupported') {
        await rejectOffScopePlanning();
        if (resolution.kind === 'abandon') {
            state.pending = null;
            await saveState();
        }

        return finishText(
            resolution.answer,
            resolution.kind === 'unsupported' ? 'limitation' : 'conversation',
        );
    }

    const extractedBrief = sanitizeSourcePatch(
        resolution.brief,
        resolution.continuesPending ? state.pending : null,
    );
    const requestedProposalIds = resolution.sourceProposalIds?.length
        ? resolution.sourceProposalIds
        : resolution.continuesPending
          ? (state.pendingProposalIds ?? [])
          : [];
    const changedGlobalSource = Boolean(
        resolution.continuesPending &&
        resolution.sourceProposalIds?.length &&
        JSON.stringify([...requestedProposalIds].sort()) !==
            JSON.stringify([...(state.pendingProposalIds ?? [])].sort()),
    );
    const changedGlobalTasks = new Set(
        changedGlobalSource
            ? state.pending?.tasks
                  .filter((task) => !task.source)
                  .map((task) => task.id)
            : [],
    );
    const pendingForMerge =
        state.pending && changedGlobalSource
            ? {
                  tasks: state.pending.tasks.map((task) => {
                      if (!changedGlobalTasks.has(task.id)) {
                          return task;
                      }

                      const {
                          sourceText: _previousText,
                          words: _previousWords,
                          ...requirements
                      } = task;

                      return requirements;
                  }),
              }
            : state.pending;
    const mergedBrief = resolution.continuesPending
        ? mergePendingLearningContentBrief(pendingForMerge, extractedBrief)
        : extractedBrief;
    const countedBrief =
        resolution.kind === 'generate'
            ? honorExplicitVocabularyCount(mergedBrief, input.message.content)
            : mergedBrief;

    if (
        countedBrief === 'clarify-lists' ||
        (input.vocabularyPlanRequired &&
            typeof countedBrief !== 'string' &&
            (countedBrief.tasks.length !== 1 ||
                countedBrief.tasks[0]?.kind !== 'vocabulary'))
    ) {
        return clarifyVocabularyPlan();
    }

    if (countedBrief === 'output-capacity') {
        return finishText(
            learningContentPresentation({
                status: 'unsupported',
                limitationCode: 'output-capacity',
                brief: mergedBrief,
                preferences: input.preferences,
                message: input.message.content,
                replyLanguage: resolution.replyLanguage,
            }),
            'limitation',
        );
    }

    const resolvedBrief = explanationPolicy(countedBrief);
    const reading = await resolveListeningReading({
        brief: resolvedBrief,
        selection: frozenSources.selection,
        referencedBlocks: mentionedSourceIds,
        replyLanguage: resolution.replyLanguage,
        message: input.message.content,
        selectedKey: selectedReading?.key,
        matchedTitle: resolution.sourceMatch?.term,
        read: async () => {
            const durable = (await input.readGeneratedReadings?.()) ?? [];
            const included = new Set(
                durable.map((reading) => reading.key.split('/')[0]),
            );

            return [
                ...durable,
                ...Array.from(loaded.readingsByProposal)
                    .reverse()
                    .flatMap(([id, readings]) =>
                        included.has(id) ? [] : readings,
                    ),
            ]
                .sort((a, b) =>
                    (b.publishedAt ?? '').localeCompare(a.publishedAt ?? ''),
                )
                .slice(0, 8);
        },
    });

    if (!reading.brief) {
        state.pending = resolvedBrief;
        state.replyLanguage = resolution.replyLanguage;
        state.pendingReadingChoices = reading.choices;
        state.pendingSources = undefined;
        state.pendingProposalIds = undefined;
        await saveState();

        return finishText(
            reading.question,
            'clarification',
            reading.choices?.map((choice) => choice.label),
        );
    }

    const requestedBrief = reading.brief;
    const globalProposalIds = requestedBrief.tasks.some((task) => !task.source)
        ? requestedProposalIds
        : [];
    const sourceIds = [
        ...new Set([
            ...globalProposalIds,
            ...requestedBrief.tasks.flatMap((task) =>
                task.source?.kind === 'proposal'
                    ? [task.source.proposalId]
                    : [],
            ),
        ]),
    ];
    const clarifySource = async () => {
        const clarification = TutorRequestResolutionSchema.parse(
            await resolveRequest(
                JSON.stringify({
                    instruction:
                        'Ask one concise localized clarification: the requested source is unavailable, outside the recent eight proposals, or ambiguous. Ask the learner to choose a recent source or restate/copy the material. Return kind clarify and preserve every known task.',
                    preferences: input.preferences,
                    currentMessage: input.message.content,
                    ...projectTutorPendingBrief(requestedBrief),
                    priorProposals: state.proposals,
                }),
                `${input.operationId}:source-clarification`,
            ),
        );

        if (clarification.kind !== 'clarify') {
            throw new Error('Specify which learning source to use.');
        }

        // Match snapshots against their original selector before replacing the
        // pending brief; otherwise a failed new source could inherit old material.
        let preserved;
        try {
            const retained = resolution.continuesPending
                ? restorePendingExerciseSources(state, requestedBrief)
                : new Map();

            changedGlobalTasks.forEach((taskId) => retained.delete(taskId));
            preserved = TutorRequestStateSchema.shape.pendingSources.parse(
                storePendingExerciseSources(retained),
            );
        } catch {
            preserved = undefined;
        }

        state.pending = requestedBrief;
        state.pendingSources = preserved;
        state.pendingProposalIds = globalProposalIds.length
            ? [...globalProposalIds]
            : undefined;

        await saveState();

        return finishText(clarification.question, 'clarification');
    };

    if (
        proposalSelectionNeedsClarification(
            state.proposals,
            sourceIds,
            input.message.content,
            resolution.sourceMatch?.term,
        )
    ) {
        return clarifySource();
    }

    const sources = sourceIds.flatMap((id) => loaded.blocks.get(id) ?? []);
    const recordingUsesAnotherBranch = requestedBrief.tasks.some((task) => {
        if (task.kind !== 'audio') {
            return false;
        }

        const proposals =
            task.source?.kind === 'proposal'
                ? [task.source.proposalId]
                : !task.source && !task.sourceText
                  ? globalProposalIds
                  : [];

        return proposals.some((id) => !loaded.readingsByProposal.has(id));
    });

    if (
        recordingUsesAnotherBranch ||
        sourceIds.some((id) => !loaded.blocks.has(id))
    ) {
        return clarifySource();
    }

    let brief;
    let taskSources;
    try {
        const retained = resolution.continuesPending
            ? restorePendingExerciseSources(state, requestedBrief)
            : new Map();

        changedGlobalTasks.forEach((taskId) => retained.delete(taskId));

        if (
            resolution.continuesPending &&
            requestedBrief.tasks.some(
                (task) =>
                    task.kind === 'exercises' &&
                    task.sourceText &&
                    !retained.has(task.id) &&
                    task.source?.kind !== 'task' &&
                    state.pending?.tasks.some(
                        (original) =>
                            original.id === task.id &&
                            original.sourceText === task.sourceText,
                    ),
            )
        ) {
            throw new Error(
                'The pending source origin is unavailable. Select it again.',
            );
        }

        taskSources = await resolveExerciseSourceContexts(
            input,
            requestedBrief,
            loaded.blocks,
            retained,
            sourceIds,
        );

        brief = groundLearningContentBrief(
            requestedBrief,
            frozenSources,
            loaded.blocks,
            sources,
            exerciseGroundingSources(taskSources),
        );
    } catch {
        return clarifySource();
    }

    let captured;
    try {
        captured = TutorRequestStateSchema.shape.pendingSources.safeParse(
            storePendingExerciseSources(taskSources),
        );
    } catch {
        return clarifySource();
    }

    if (!captured.success) {
        return clarifySourceSize();
    }

    state.pending = brief;
    state.pendingSources = captured.data;
    state.pendingProposalIds = globalProposalIds.length
        ? [...globalProposalIds]
        : undefined;

    await saveState();
    const authorPreferences = {
        explanationLanguage:
            exerciseRequest?.explanationLanguage ??
            (input.preferences.replyLanguage === 'auto'
                ? resolution.replyLanguage
                : input.preferences.replyLanguage),
        tone: input.preferences.tone,
        explanationLevel: input.preferences.explanationLevel,
        detail: input.preferences.detail,
        wording: input.preferences.wording,
        approach: input.preferences.approach,
    };
    const normalized = normalizeLearningContentDefaults(
        explanationPolicy(brief),
    );

    if (
        input.onGenerationStart &&
        input.canProposeBlocks &&
        !input.readOnlySource
    ) {
        const prepared = prepareNamedExerciseBrief(
            normalized.brief,
            taskSources,
            sources,
        );

        if (
            prepared.status === 'ready' &&
            !learningContentRequirements(prepared.brief)
        ) {
            const executable = createGenerationPlan(
                prepared.brief,
                taskSources,
                resolution.replyLanguage,
            );
            let context;
            try {
                context = await input.onGenerationStart(
                    executable.plan,
                    executable.sources,
                );
            } catch (error) {
                if (error instanceof LessonAllowanceExceededError) {
                    state.pendingAllowanceRefusal = true;
                    state.pendingVocabularyCountOffer =
                        error.suggestedVocabularyCount;

                    await saveState();

                    return finishText(
                        learningAllowanceCopy(
                            presentationLanguage(
                                input.preferences,
                                input.message.content,
                                resolution.replyLanguage,
                            ),
                            error.suggestedVocabularyCount,
                        ),
                        'limitation',
                    );
                }

                if (
                    !(error instanceof ConversationError) ||
                    error.code !== 'generation_scope_change'
                ) {
                    throw error;
                }

                return finishText(
                    learningContentPresentation({
                        status: 'unsupported',
                        limitationCode: 'output-capacity',
                        brief,
                        preferences: input.preferences,
                        message: input.message.content,
                        ...(resolution.replyLanguage
                            ? { replyLanguage: resolution.replyLanguage }
                            : {}),
                    }),
                    'limitation',
                );
            }

            return executePreparedGeneration(
                input,
                agents,
                signal,
                context,
                readBudget,
                validation,
                'created-in-stage',
            );
        }
    }

    const authoring = createLearningContentAuthoring({
        // Prior unapplied proposals are grounding material, not current-document reference authority.
        authorizedSources: [...taskSources.values()].flatMap((context) =>
            context.blocks.filter(
                (block) =>
                    !context.proposalId && !context.proposalIds?.has(block.id),
            ),
        ),
        taskSources,
        ...(readBudget ? { readBudget } : {}),
        generate: ({
            validationId,
            prompt,
            schema,
            signal: authoringSignal,
            maxOutputTokens,
        }) => {
            const work = () =>
                generateTutorObject({
                    agent: agents.learningContentAuthor,
                    prompt: `${prompt}\nApplication authoring preferences (trusted server-validated settings): ${JSON.stringify(authorPreferences)}\nEach task's explicit explanationLanguage takes precedence over these default settings. Use explanationLanguage for explanatory prose fields such as grammar rules, commentary and exercise explanations, applying detail, wording and approach independently. Keep every task's studied language and translation language unchanged. Preserve verbatim source passages, vocabulary terms, grammatical patterns, questions and prepared answers in their designated task languages.`,
                    schema,
                    signal: authoringSignal,
                    completedResponse: structuredResponseReader(
                        validation,
                        validationId,
                    ),
                    operationId: `${input.operationId}:${validationId}`,
                    maxOutputTokens,
                });

            return validation
                ? validation.withStructuredValidation(validationId, work)
                : work();
        },
        ...(validation
            ? {
                  trackValidatedCalls: true,
                  onCallRejected: (id: string) =>
                      validation.rejectStructuredCall(id),
              }
            : {}),
    });

    if (
        !input.canProposeBlocks ||
        input.readOnlySource ||
        !input.onContentProposal
    ) {
        throw new Error('This source cannot propose learning content.');
    }

    const operations = createLearningContentOperations({
        authoring,
        signal,
        publish: input.onContentProposal,
        resolveSources: async () => normalized.brief,
        ...(input.onTool ? { onTool: input.onTool } : {}),
    });
    const result = await operations.generateAndPropose(normalized.brief);
    if (result.status === 'needs-clarification') {
        if (result.code === 'word-count-conflict') {
            return finishText(
                learningContentPresentation({
                    status: 'needs-clarification',
                    brief,
                    preferences: input.preferences,
                    message: input.message.content,
                    replyLanguage: resolution.replyLanguage,
                    limitationCode: result.code,
                }),
                'clarification',
            );
        }

        // No author dispatch occurred. Repair the incomplete plan with one localized
        // clarification, retaining the original requirements instead of inventing defaults.
        const clarification = TutorRequestResolutionSchema.parse(
            await resolveRequest(
                JSON.stringify({
                    instruction:
                        'The host found material requirements missing. Return kind clarify with one concise localized question. Do not generate or discard any known requirements.',
                    currentMessage: input.message.content,
                    preferences: input.preferences,
                    ...projectTutorPendingBrief(brief),
                    missing: result.missing,
                    capabilities: learningContentCapabilities,
                }),
                `${input.operationId}:clarification`,
            ),
        );

        if (clarification.kind !== 'clarify') {
            throw new Error(
                'The learning request needs clarification before generation.',
            );
        }

        return finishText(clarification.question, 'clarification');
    }

    if (result.status === 'unsupported') {
        return finishText(
            learningContentPresentation({
                status: 'unsupported',
                limitationCode: result.code,
                brief,
                preferences: input.preferences,
                message: input.message.content,
                ...(resolution.replyLanguage
                    ? { replyLanguage: resolution.replyLanguage }
                    : {}),
            }),
            'limitation',
        );
    }

    if (result.status !== 'ready') {
        throw new Error(
            'The requested interactive learning content could not be generated. Retry the request.',
        );
    }

    signal.throwIfAborted();
    state.pending = null;
    const receipt = result.receipt;
    const summary = brief.tasks
        .map((task) => `${task.kind}: ${task.instruction}`)
        .join('; ')
        .slice(0, 2_000);

    await rememberReceipt(receipt, summary);
    await saveState();

    return finishText(
        learningContentPresentation({
            status: 'ready',
            brief,
            preferences: input.preferences,
            message: input.message.content,
            appliedDefaults: normalized.appliedDefaults,
            replyLanguage: resolution.replyLanguage,
        }),
        'generation',
    );
}
