import { serializeLearningContentBrief } from './learning-content-transport';
import {
    TutorRequestResolutionSchema,
    tutorRequestStateKey,
    type TutorRequestState,
} from './tutor-request-contract';
import {
    buildTutorPlannerPrompt,
    tutorPlannerInputBytes,
} from './tutor-planner-prompt';
import { projectTutorUserMessage } from './tutor-message-context';
import { describe, expect, it } from 'vitest';
import {
    tutorAdmissionInputBytes,
    tutorReservedInputBytes,
    tutorMinimumInputBytes,
} from './tutor-context-budget';

const context = {
    message: {
        id: 'fixture',
        role: 'user' as const,
        content: 'Explain hola.',
        createdAt: '2026-10-22T00:00:00Z',
    },
    sourceContext: { title: 'Synthetic source' },
    preferences: {
        mode: 'auto' as const,
        replyLanguage: 'auto' as const,
        tone: 'neutral' as const,
        explanationLevel: 'auto' as const,
    },
};

describe('conversation admitted input budget', () => {
    it('can plan a fresh topic after a large vocabulary block is inserted and retains explicitly referenced editor text', () => {
        const original = 'PRIOR_SAVED_TERMS '.repeat(1300);
        const plan = (content: string) =>
            JSON.parse(
                buildTutorPlannerPrompt({
                    ...context,
                    message: {
                        ...context.message,
                        content,
                        modelContent: projectTutorUserMessage({
                            content,
                            editorContext: { content: original },
                        }),
                    },
                }),
            );
        const fresh = plan(
            'Generate vocabulary with top 10 words that are used in context of shopping, English to Russian.',
        );

        expect(JSON.stringify(fresh.currentMessage)).not.toContain(
            'PRIOR_SAVED_TERMS',
        );

        expect(fresh.availableTextSources.editor).toBe(original.length);
        const referenced = plan(
            'Generate vocabulary about politics from the passage.',
        );

        expect(JSON.stringify(referenced.currentMessage)).toContain(
            'PRIOR_SAVED_TERMS',
        );
    });

    it('plans against a mentioned generated version after a large dictionary has been inserted into the draft', () => {
        const original = 'ORIGINAL_TRANSLATIONS '.repeat(2_000);
        const content = 'Make one quiz from @revised.';
        const proposalId = '01900000-0000-4000-8000-000000000001';
        const blockId = '01900000-0000-4000-8000-000000000002';
        const input = {
            ...context,
            message: {
                ...context.message,
                content,
                modelContent: projectTutorUserMessage({
                    content,
                    editorContext: {
                        content: original,
                        selectedText: 'retained selection',
                    },
                    promptMentions: [
                        {
                            kind: 'proposal-block',
                            proposalId,
                            blockId,
                            start: 19,
                            end: 27,
                        },
                    ],
                }),
            },
            sourceContext: {
                sourceKind: 'knowledge',
                snapshotScope: 'workspace',
                blockProposalsAvailable: true,
                proposalBlocks: [
                    { proposalId, blockId, type: 'vocabulary', count: 100 },
                ],
            },
        };
        const before = structuredClone(input);
        const prompt = buildTutorPlannerPrompt(input);
        expect(prompt).not.toContain('ORIGINAL_TRANSLATIONS');
        expect(prompt).toContain(proposalId);
        expect(prompt).toContain('retained selection');
        expect(input).toEqual(before);
        expect(tutorMinimumInputBytes(input)).toBeLessThan(64_000);
    });

    it('can return a pending topic list exactly as the planner sees it', () => {
        const tasks = ['first', 'second'].map((id) => ({
            id,
            kind: 'vocabulary' as const,
            language: 'fr',
            translationLanguage: 'ru',
            maxCount: 50,
            instruction: 'Political vocabulary.',
        }));
        const state = {
            pending: { tasks, outputOrder: ['second', 'first'] },
            proposals: [],
        };
        const { pendingBrief } = JSON.parse(
            buildTutorPlannerPrompt(context, state),
        );

        expect(
            TutorRequestResolutionSchema.parse({
                kind: 'generate',
                replyLanguage: 'fr',
                continuesPending: true,
                brief: pendingBrief,
            }),
        ).toMatchObject({ brief: state.pending });
    });

    it('fits a realistic Knowledge editor without reserving unrelated authoring and retrieval calls', () => {
        const input = {
            ...context,
            message: {
                ...context.message,
                modelContent: projectTutorUserMessage({
                    content:
                        'Generate ten French words with Russian translations.',
                    editorContext: {
                        content: 'Shopping vocabulary. '.repeat(750),
                    },
                }),
            },
            sourceContext: {
                sourceKind: 'knowledge',
                snapshotScope: 'workspace',
                blockProposalsAvailable: true,
                availableMaterialCount: 4,
                retrievedContextByteBound: 21015,
            },
        };

        expect(tutorReservedInputBytes(input) + 4096).toBeLessThan(64000);
    });

    it('counts retained pending instructions and proposal descriptors in the irreducible planner envelope', () => {
        const input = {
            ...context,
            sourceContext: {
                sourceKind: 'knowledge',
                snapshotScope: 'workspace',
                blockProposalsAvailable: true,
            },
        };
        const state: TutorRequestState = {
            pending: {
                tasks: Array.from({ length: 8 }, (_, index) => ({
                    id: `task-${index}`,
                    kind: 'grammar',
                    instruction: '\\'.repeat(2_500),
                    language: 'fr',
                })),
            },
            proposals: [
                {
                    id: '01900000-0000-4000-8000-000000000001',
                    summary: 'Retained exact proposal description.',
                },
            ],
        };
        const retained = [
            {
                key: tutorRequestStateKey,
                value: {
                    ...state,
                    pending: JSON.parse(
                        serializeLearningContentBrief(state.pending!),
                    ),
                },
            },
        ];
        const minimum = tutorMinimumInputBytes(input, retained);
        expect(minimum).toBe(tutorPlannerInputBytes(input, state) + 4096);
        expect(minimum).toBeGreaterThan(64_000);
        expect(tutorMinimumInputBytes(input)).toBeLessThan(64_000);
        expect(buildTutorPlannerPrompt(input, state)).toContain(
            'Retained exact proposal description.',
        );
    });

    it('keeps an older pending passage in server storage and budgets source descriptors regardless of the current editor', () => {
        const passage =
            'OLD_PENDING_SOURCE' + 'La source originale. '.repeat(1_700);
        const input = {
            ...context,
            message: {
                ...context.message,
                modelContent: projectTutorUserMessage({
                    content: 'French.',
                    editorContext: { content: 'CHANGED_CURRENT_EDITOR' },
                }),
            },
            sourceContext: {
                sourceKind: 'knowledge',
                snapshotScope: 'workspace',
                blockProposalsAvailable: true,
            },
        };
        const state: TutorRequestState = {
            pending: {
                tasks: [
                    {
                        id: 'grammar',
                        kind: 'grammar',
                        instruction: 'Explain the retained source.',
                        source: { kind: 'editor' },
                        sourceText: passage,
                    },
                ],
            },
            proposals: [],
        };
        const retained = [
            {
                key: tutorRequestStateKey,
                value: {
                    ...state,
                    pending: JSON.parse(
                        serializeLearningContentBrief(state.pending!),
                    ),
                },
            },
        ];
        const original = structuredClone(retained);
        const prompt = buildTutorPlannerPrompt(input, state);
        expect(prompt).not.toContain('OLD_PENDING_SOURCE');
        expect(prompt).toContain('CHANGED_CURRENT_EDITOR');
        const { pendingBrief, pendingSourceDescriptors } = JSON.parse(prompt);
        expect(pendingBrief).toEqual({
            tasks: [
                {
                    id: 'grammar',
                    kind: 'grammar',
                    instruction: 'Explain the retained source.',
                    source: { kind: 'editor' },
                },
            ],
        });

        expect(pendingSourceDescriptors).toEqual([
            {
                taskId: 'grammar',
                characters: passage.length,
                utf8Bytes: Buffer.byteLength(passage),
            },
        ]);

        expect(prompt).toContain(String(passage.length));
        expect(tutorMinimumInputBytes(input, retained)).toBe(
            tutorPlannerInputBytes(input, state) + 4096,
        );

        expect(tutorMinimumInputBytes(input, retained)).toBeLessThan(64_000);
        expect(tutorAdmissionInputBytes(input, [], retained)).toBeLessThan(
            64_000,
        );

        expect(retained).toEqual(original);
    });

    it('bounds a short new prompt using real framing instead of the model context maximum', () => {
        const bound = tutorAdmissionInputBytes(context, [], []);
        expect(bound).toBeGreaterThan(tutorReservedInputBytes(context) + 4096);
        expect(bound).toBeLessThan(64000);
    });

    it('includes retained source, history and memory bytes before dispatch', () => {
        const initial = tutorAdmissionInputBytes(context, [], []);
        const expanded = tutorAdmissionInputBytes(
            {
                ...context,
                sourceContext: {
                    title: 'Synthetic source',
                    text: '界'.repeat(1000),
                },
            },
            [{ text: 'history'.repeat(1000) }],
            [{ observations: 'memory'.repeat(1000) }],
        );

        expect(expanded - initial).toBeGreaterThan(15000);
    });
});
