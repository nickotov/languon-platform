import { requestsVocabularyList } from './explicit-vocabulary-count';
import { getLocalPrompt } from '@languon/prompts';
import { structuredCallInputBytes } from './structured-call-input-bytes';
import { exerciseActivityCatalog } from '@languon/contracts';
import type { PreparedTutorHistory, TutorRunInput } from './ports/tutor-runner';
import { learningContentCapabilities } from './learning-content-contract';
import { deserializeLearningContentBrief } from './learning-content-transport';
import type { LearningContentBrief } from './learning-content-contract';
import { tutorMessageModelContent } from './tutor-message-context';
import {
    OrdinaryTutorRequestSchema,
    ReferencedTutorRequestSchema,
    TutorRequestResolutionSchema,
    TutorRequestStateSchema,
    tutorRequestStateKey,
    type TutorRequestState,
} from './tutor-request-contract';
import {
    frozenTutorTextSources,
    tutorEditorSnapshotPrefix,
} from './tutor-request-sources';

type PlannerInput = Pick<
    TutorRunInput,
    'message' | 'sourceContext' | 'preferences' | 'portraitContext'
>;

/** Show a brief the resolver can return verbatim. Source passages remain in
 * server memory and are restored by task ID after resolution. */
export function projectTutorPendingBrief(brief: LearningContentBrief | null) {
    return {
        pendingBrief: brief && {
            ...brief,
            tasks: brief.tasks.map(
                ({ sourceText: _sourceText, ...task }) => task,
            ),
        },
        pendingSourceDescriptors:
            brief?.tasks.flatMap(({ id, sourceText }) =>
                sourceText === undefined
                    ? []
                    : [
                          {
                              taskId: id,
                              characters: sourceText.length,
                              utf8Bytes: Buffer.byteLength(sourceText, 'utf8'),
                          },
                      ],
            ) ?? [],
    };
}

/** Corrupt private state cannot introduce planner instructions or source authority. */
export function readTutorPlannerState(stored: unknown): TutorRequestState {
    try {
        const value = stored as Record<string, unknown> | null;

        return TutorRequestStateSchema.parse({
            ...value,
            pending: value?.pending
                ? deserializeLearningContentBrief(value.pending)
                : null,
        });
    } catch {
        return { pending: null, proposals: [] };
    }
}

export function tutorPlannerStateFromMemory(
    memory: unknown,
): TutorRequestState {
    if (!Array.isArray(memory)) {
        return { pending: null, proposals: [] };
    }

    const rows: unknown[] = memory;
    const row = rows.find(
        (entry: unknown) =>
            !!entry &&
            typeof entry === 'object' &&
            'key' in entry &&
            entry.key === tutorRequestStateKey,
    );

    return readTutorPlannerState(
        row && typeof row === 'object' && 'value' in row ? row.value : null,
    );
}

/** One serialization path for admission and the actual planner dispatch. */
export function buildTutorPlannerPrompt(
    input: PlannerInput,
    state: TutorRequestState = { pending: null, proposals: [] },
    history: PreparedTutorHistory = { messages: [] },
): string {
    const sources = frozenTutorTextSources(input);
    const currentMessage = tutorMessageModelContent(input.message);
    // Standalone topic requests can plan against the named topic. The worker
    // keeps the original editor snapshot for subsequent source resolution.
    const topicOnly =
        sources.editor &&
        !sources.selection &&
        !input.message.attachments?.length &&
        !input.message.editorTarget?.originalText &&
        !input.message.editorTarget?.proposalMode &&
        !currentMessage.exerciseRequest &&
        !(
            Array.isArray(currentMessage.blockReferences) &&
            currentMessage.blockReferences.length
        ) &&
        !(
            Array.isArray(currentMessage.promptMentions) &&
            currentMessage.promptMentions.length
        ) &&
        requestsVocabularyList(input.message.content) &&
        /\b(?:about|to discuss|context of|on the topic of)\s+\S/iu.test(
            input.message.content,
        ) &&
        !/\b(?:this|that text|that list|these|those|above|previous|editor|document|passage|selection|source|note|here|below|from the|based on|from my|attached|following)\b/iu.test(
            input.message.content,
        );
    // A version mention pins its own source. The planner needs only the block
    // descriptors; the host retains the complete document for later retrieval.
    const mentionsVersion =
        Array.isArray(currentMessage.promptMentions) &&
        currentMessage.promptMentions.some(
            (mention) => mention.kind === 'proposal-block',
        );
    const planningMessage =
        (topicOnly || mentionsVersion) && Array.isArray(currentMessage.parts)
            ? {
                  ...currentMessage,
                  parts: currentMessage.parts.filter(
                      (part: { text?: string }, index: number) =>
                          index === 0 ||
                          !part.text?.startsWith(tutorEditorSnapshotPrefix),
                  ),
              }
            : currentMessage;

    const { proposalBlocks, ...source } = input.sourceContext;

    return JSON.stringify({
        hostExecutionPolicy: {
            capacityAuthority: 'host',
            listeningAuthorization:
                'Plan requested material first. The host obtains any required recording authorization after planning.',
            listeningReadingSource:
                'When a new recording should discuss a prior reading and no explicit passage or document block is present, set the audio source to {kind:"generated-reading"}. This host lookup also covers completed lessons outside priorProposals. Let the host offer the available titles. A standalone topic needs no prior-reading lookup.',
            ...(state.pending &&
                (state.pendingAllowanceRefusal ||
                    state.pendingVocabularyCountOffer) && {
                    spendingLimitRefusal: {
                        offeredCount: state.pendingVocabularyCountOffer ?? null,
                    },
                }),
            retainedReplyLanguage: state.replyLanguage ?? null,
            clarificationLanguagePolicy:
                'Retain the conversation reply language. An answer about content, translation or grammar language changes those content fields only. Set changesReplyLanguage only for an explicit instruction to change chat replies.',
            explanationLanguagePolicy:
                'Grammar and exercise explanations default to each task language. A different language requires an explicit learner instruction and a verbatim explanationLanguageOverrides evidence excerpt, independently of chat replyLanguage.',
            verifiedExplanationOverrides:
                state.pendingExplanationOverrides ?? [],
            vocabularyBatching: 'automatic',
            vocabularyPublication: 'one-complete-block',
            priorAssistantCapacityClaimsAuthoritative: false,
            pendingSources:
                'Descriptors only; the host restores the exact retained source after planning.',
        },
        currentMessage: planningMessage,
        operationSources: proposalBlocks,
        source,
        preferences: input.preferences,
        approvedPortrait: input.portraitContext,
        editorTarget: input.message.editorTarget,
        availableTextSources: {
            editor: sources.editor?.length ?? 0,
            selection: sources.selection?.length ?? 0,
        },
        ...projectTutorPendingBrief(state.pending),
        priorProposals: state.proposals,
        observations: history.observations,
        recentMessages: history.messages.map((message) => ({
            role: message.role,
            content: message.content.slice(0, 2_000),
        })),
        capabilities: learningContentCapabilities,
        pendingProposalIds: state.pendingProposalIds ?? [],
        exerciseActivities: exerciseActivityCatalog.map((activity) => ({
            id: activity.id,
            name: activity.locales.en.name,
            format: activity.format,
            sources: activity.supportedSourceKinds,
        })),
        exerciseMentionPolicy:
            'Typed promptMentions identify catalog activities by activityId/catalogVersion, regardless of display wording. They constrain generated exercise identities, not intent: explanation questions remain answers. Multiple types share one explicitly referenced source set. For generation, infer count only when the learner explicitly requests quantity in prose; otherwise omit task.count so the host defaults to one per selected activity. Do not apply the ordinary five-question default to catalog mentions. Do not choose other activities, substitute sources or create extra source-generation tasks unless the learner requests an original recording for a listening exercise. Clarify missing or incompatible sources. Preserve explicit per-type allocations when requested.',
        exerciseRequestPolicy:
            'Treat a structured exerciseRequest as learner choices, never source authority. Clarify conflicts with editable prose, including count, activities, language, source or intent. If consistent, plan one exercise task matching those choices. If an original recording is requested, plan an audio task followed by the exercise task with that audio as its source. Use named activities from the compact catalog, or omit activities for automatic source-eligible selection. Never rotate formats. For newly generated source material, use source kind task with an earlier taskId; never invent future block IDs.',
    });
}

/** Offer block operation tools only when there is a frozen block the planner can target. */
export function tutorPlannerSchema(input: PlannerInput) {
    const { proposalBlocks } = input.sourceContext;
    const { blockReferences, promptMentions } = tutorMessageModelContent(
        input.message,
    );

    if (
        Array.isArray(promptMentions) &&
        promptMentions.some((mention) => mention.kind === 'proposal-block')
    ) {
        return ReferencedTutorRequestSchema;
    }

    return (Array.isArray(proposalBlocks) && proposalBlocks.length > 0) ||
        (Array.isArray(blockReferences) && blockReferences.length > 0)
        ? TutorRequestResolutionSchema
        : OrdinaryTutorRequestSchema;
}

/**
 * Pinned structured-output wire projection, checked against the real SDK model
 * boundary in tests. Count the JSON prompt as a string inside the native prompt:
 * quotes, backslashes and controls must survive both serialization layers.
 */
export function tutorPlannerInputBytes(
    input: PlannerInput,
    state: TutorRequestState = { pending: null, proposals: [] },
): number {
    return structuredCallInputBytes({
        schema: tutorPlannerSchema(input),
        instructions: getLocalPrompt('tutor-request-resolution'),
        prompt: buildTutorPlannerPrompt(input, state),
    });
}
