import {
    ConversationPromptMentionsSchema,
    LearningBlockSchema,
    validConversationPromptMentions,
} from '@languon/contracts';
import { getLocalPrompt } from '@languon/prompts';
import { deserializeLearningContentBrief } from '../../src/modules/conversations/application/learning-content-transport';
import { markdownGrammarProposal } from './contextual-block-proposal-fixture';
import { randomUUID } from 'node:crypto';
import {
    shoppingVocabularyBatch,
    translatedShoppingEntries,
} from './contextual-shopping-vocabulary-fixture';
import { namedExerciseFixture } from './named-exercise-fixture';

function planningSourceCatalog(
    prompt: unknown,
    referencedOnly = false,
): { id: string; type: string; title?: string }[] {
    if (!Array.isArray(prompt)) {
        return [];
    }

    for (const message of prompt) {
        if (message?.role !== 'user') {
            continue;
        }

        const parts =
            typeof message.content === 'string'
                ? [message.content]
                : Array.isArray(message.content)
                  ? message.content.map((part: { text?: unknown }) => part.text)
                  : [];

        for (const part of parts) {
            if (typeof part !== 'string') {
                continue;
            }

            try {
                const input = JSON.parse(part) as {
                    source?: {
                        referencedBlocks?: {
                            id: string;
                            type: string;
                            title?: string;
                        }[];
                        availableBlocks?: {
                            id: string;
                            type: string;
                            title?: string;
                        }[];
                    };
                };

                if (
                    referencedOnly &&
                    Array.isArray(input.source?.referencedBlocks)
                ) {
                    return input.source.referencedBlocks;
                }

                if (
                    !referencedOnly &&
                    Array.isArray(input.source?.availableBlocks)
                ) {
                    return input.source.availableBlocks;
                }
            } catch {
                /* Schema instructions are not the actual planning input. */
            }
        }
    }

    return [];
}

/** Scripted provider outputs prove wiring only, never natural-language intent quality. */
export function fixtureRequestResolution(question: string, prompt: unknown) {
    if (question === 'Uninserted French reading fixture') {
        return {
            kind: 'generate',
            replyLanguage: 'en',
            brief: {
                tasks: [
                    {
                        id: 'uninserted-reading',
                        kind: 'prose',
                        instruction:
                            'Write a concise French reading about democratic debate.',
                        language: 'fr',
                    },
                ],
                outputOrder: ['uninserted-reading'],
            },
        };
    }

    if (
        question ===
        'Create a two-speaker dialogue in French, up to one minute long, discussing the text. Then add one listening comprehension question based on the dialogue.'
    ) {
        return {
            kind: 'generate',
            replyLanguage: 'en',
            brief: {
                tasks: [
                    {
                        id: 'intent-dialogue',
                        kind: 'audio',
                        instruction:
                            'Write a French dialogue that discusses the generated reading.',
                        language: 'fr',
                        speakerCount: 2,
                        maxDurationSeconds: 60,
                        source: { kind: 'selection' },
                    },
                    {
                        id: 'intent-dialogue-check',
                        kind: 'exercises',
                        instruction: 'Check understanding of the dialogue.',
                        language: 'fr',
                        explanationLanguage: 'fr',
                        source: {
                            kind: 'task',
                            taskId: 'intent-dialogue',
                        },
                        count: 1,
                        activities: [{ activityId: 'L01', count: 1 }],
                    },
                ],
                outputOrder: ['intent-dialogue', 'intent-dialogue-check'],
            },
        };
    }

    if (question === 'Listening lesson fixture') {
        return {
            kind: 'generate',
            replyLanguage: 'en',
            brief: {
                tasks: [
                    {
                        id: 'listening-recording',
                        kind: 'audio',
                        instruction:
                            'Write a short two-speaker French dialogue about meeting at a station.',
                        language: 'fr',
                        speakerCount: 2,
                    },
                    {
                        id: 'listening-check',
                        kind: 'exercises',
                        instruction:
                            'Check understanding of the recording in three formats.',
                        language: 'fr',
                        explanationLanguage: 'fr',
                        source: {
                            kind: 'task',
                            taskId: 'listening-recording',
                        },
                        count: 3,
                        activities: [
                            { activityId: 'L01', count: 1 },
                            { activityId: 'L04', count: 1 },
                            { activityId: 'L02', count: 1 },
                        ],
                    },
                ],
                outputOrder: ['listening-recording', 'listening-check'],
            },
        };
    }

    if (question === 'Composable lesson fixture') {
        return {
            kind: 'generate',
            replyLanguage: 'en',
            brief: {
                tasks: [
                    {
                        id: 'composable-reading',
                        kind: 'prose',
                        instruction: 'Write a short French reading.',
                        language: 'fr',
                    },
                    {
                        id: 'composable-grammar',
                        kind: 'grammar',
                        instruction: 'Explain French grammar.',
                        language: 'fr',
                        explanationLanguage: 'fr',
                    },
                    {
                        id: 'composable-grammar-exercises',
                        kind: 'exercises',
                        instruction: 'Check the grammar.',
                        language: 'fr',
                        explanationLanguage: 'fr',
                        source: {
                            kind: 'task',
                            taskId: 'composable-grammar',
                        },
                        count: 3,
                        activities: [{ activityId: 'G02', count: 3 }],
                    },
                ],
                outputOrder: [
                    'composable-reading',
                    'composable-grammar',
                    'composable-grammar-exercises',
                ],
            },
        };
    }

    let fixtureQuestion = question;
    let repairingPlan = false;
    for (const message of Array.isArray(prompt) ? prompt : []) {
        const contents =
            typeof message?.content === 'string'
                ? [message.content]
                : Array.isArray(message?.content)
                  ? message.content.map((part: { text?: string }) => part.text)
                  : [];

        for (const content of contents) {
            if (typeof content !== 'string') {
                continue;
            }

            let input;
            try {
                input = JSON.parse(content) as {
                    planCorrection?: { code?: string };
                    currentMessage?: {
                        promptMentions?: unknown;
                        exerciseRequest?: {
                            count: number;
                            activities?: {
                                activityId: string;
                                count: number;
                            }[];
                            language: string;
                            explanationLanguage: string;
                            difficulty: string;
                        };
                        blockReferences?: string[];
                        parts?: { text?: string }[];
                    };
                };
            } catch {
                continue;
            }

            if (
                message.role === 'user' &&
                input.currentMessage &&
                input.planCorrection?.code === 'schema-invalid'
            ) {
                repairingPlan = true;
            }

            let request = input.currentMessage?.exerciseRequest;
            const mentions = ConversationPromptMentionsSchema.safeParse(
                input.currentMessage?.promptMentions ?? [],
            );

            if (
                mentions.success &&
                mentions.data.length > 0 &&
                validConversationPromptMentions(question, mentions.data)
            ) {
                let cursor = 0;
                const prose: string[] = [];
                for (const mention of mentions.data) {
                    prose.push(question.slice(cursor, mention.start));
                    cursor = mention.end;
                }

                prose.push(question.slice(cursor));
                fixtureQuestion = prose.join('').trim();
            }

            if (
                fixtureQuestion ===
                    'Make one recall exercise from this list.' &&
                mentions.success
            ) {
                const selected = mentions.data.filter(
                    (mention) => mention.kind === 'proposal-block',
                );

                if (selected.length !== 1) {
                    throw new Error(
                        'The recall fixture requires one explicit generated version.',
                    );
                }

                const source = selected[0]!;

                return {
                    kind: 'block-operations',
                    replyLanguage: 'en',
                    operations: [
                        {
                            id: 'recall-from-revision',
                            kind: 'create',
                            instruction:
                                'Create a recall exercise from the selected version.',
                            dependsOn: [],
                            sources: [
                                {
                                    kind: 'proposal',
                                    proposalId: source.proposalId,
                                    blockId: source.blockId,
                                },
                            ],
                            task: {
                                id: 'recall-from-revision',
                                kind: 'exercises',
                                instruction:
                                    'Recall the first word from its Russian meaning.',
                                language: 'en',
                                count: 1,
                                activities: [{ activityId: 'V01', count: 1 }],
                            },
                        },
                    ],
                };
            }

            const activityIds = mentions.success
                ? [
                      ...new Set(
                          mentions.data.flatMap((mention) =>
                              mention.kind === 'exercise'
                                  ? [mention.activityId]
                                  : [],
                          ),
                      ),
                  ]
                : [];
            const ids = input.currentMessage?.blockReferences ?? [];
            const selection = input.currentMessage?.parts?.some((part) =>
                part.text?.startsWith('Selected passage'),
            );

            // Script only the fixture's explicit generation wording, not exercise explanations.
            if (
                !request &&
                activityIds.length &&
                /^Generate\b/iu.test(fixtureQuestion)
            ) {
                const catalog = planningSourceCatalog(prompt, true);
                const authorizedSources =
                    ids.length > 0 &&
                    ids.every((id) => catalog.some((block) => block.id === id));

                if (!selection && !authorizedSources) {
                    return {
                        kind: 'clarify',
                        replyLanguage: 'en',
                        question:
                            'Choose the document source blocks or a passage for the selected exercise.',
                        brief: {
                            tasks: [
                                {
                                    id: 'requested-exercises',
                                    kind: 'exercises',
                                    instruction:
                                        'Prepare the selected named activities.',
                                    activities: activityIds.map(
                                        (activityId) => ({
                                            activityId,
                                            count: 1,
                                        }),
                                    ),
                                    count: activityIds.length,
                                },
                            ],
                        },
                    };
                }

                const explicitCount = /^Generate\s+(\d+)\b/iu.exec(
                    fixtureQuestion,
                )?.[1];
                const count = explicitCount
                    ? Number(explicitCount)
                    : activityIds.length;

                request = {
                    count,
                    activities: activityIds.map((activityId, index) => ({
                        activityId,
                        count:
                            Math.floor(count / activityIds.length) +
                            (index < count % activityIds.length ? 1 : 0),
                    })),
                    language: 'en',
                    explanationLanguage: 'en',
                    difficulty: 'beginner',
                };
            }

            if (!request) {
                continue;
            }

            return {
                kind: 'generate',
                replyLanguage: request.explanationLanguage,
                brief: {
                    tasks: [
                        {
                            id: 'requested-exercises',
                            kind: 'exercises',
                            instruction:
                                'Prepare the requested named activities using the exact selected source.',
                            count: request.count,
                            activities: request.activities,
                            language: request.language,
                            explanationLanguage: request.explanationLanguage,
                            difficulty: request.difficulty,
                            source: selection
                                ? { kind: 'selection' }
                                : {
                                      kind: 'editor',
                                      ...(ids.length === 1
                                          ? { blockId: ids[0] }
                                          : {}),
                                  },
                        },
                    ],
                },
            };
        }
    }

    const shopping =
        /^Generate vocabulary with top (100|50|10)( \(not 50, but 100!\))? words/u.exec(
            question,
        );

    const recoveryCase =
        /^Translate the shopping vocabulary to Russian \(recovery fixture (\d+)\)\.$/u.exec(
            question,
        )?.[1];

    if (
        question === 'Good, but the translations should be in Russian.' ||
        recoveryCase
    ) {
        const messages = Array.isArray(prompt) ? prompt : [];
        const user = messages.findLast((message) => message.role === 'user');
        const text =
            typeof user?.content === 'string'
                ? user.content
                : user?.content?.find(
                      (part: { type: string }) => part.type === 'text',
                  )?.text;
        const inputs = JSON.parse(text).operationSources as {
            kind: string;
            proposalId?: string;
            blockId: string;
            type: string;
        }[];
        const vocabulary = inputs.filter(
            (item) => item.kind === 'proposal' && item.type === 'vocabulary',
        );

        if (vocabulary.length !== 1 || !vocabulary[0]?.proposalId) {
            throw new Error(
                'The translation planner fixture needs the exact uninserted proposal version.',
            );
        }

        const { blockId, proposalId } = vocabulary[0];

        return {
            kind: 'block-operations',
            replyLanguage: 'en',
            operations: [
                {
                    id: 'translate-list',
                    kind: 'translate-vocabulary',
                    sources: [{ kind: 'proposal', proposalId, blockId }],
                    dependsOn: [],
                    instruction: recoveryCase
                        ? `Translate the existing vocabulary and examples into Russian (recovery fixture ${recoveryCase}).`
                        : 'Translate the existing vocabulary and example translations into Russian.',
                    translationLanguage: 'ru',
                },
            ],
        };
    }

    if (shopping) {
        return {
            kind: 'generate',
            replyLanguage: 'en',
            brief: {
                tasks: [
                    {
                        id: 'shopping-vocabulary',
                        kind: 'vocabulary',
                        // The first 100-entry plan omits a required field, as a model can
                        // return parseable JSON that still violates the planner schema.
                        instruction:
                            shopping[1] === '100' &&
                            !shopping[2] &&
                            !repairingPlan
                                ? undefined
                                : 'Teach common words used when shopping.',
                        language: 'en',
                        translationLanguage: question.endsWith(
                            'English to French.',
                        )
                            ? 'fr'
                            : 'ru',
                        // Reproduce a planner carrying the previously offered count into a correction.
                        count: shopping[2] ? 50 : Number(shopping[1]),
                    },
                ],
            },
        };
    }

    if (question.startsWith('Copy prepared audio')) {
        const catalog = planningSourceCatalog(prompt);
        const audio = catalog.filter(
            (block) =>
                block.type === 'audio' &&
                block.title === 'Prepare recording later',
        );

        if (audio.length !== 1) {
            throw new Error(
                'The copy fixture requires one exact prepared audio catalog entry.',
            );
        }

        return { kind: 'copy', sourceBlockIds: [audio[0]!.id] };
    }

    if (question.startsWith('Update French')) {
        const vocabulary = planningSourceCatalog(prompt).filter(
            (block) => block.type === 'vocabulary',
        );

        if (vocabulary.length !== 1) {
            throw new Error(
                'The revision fixture requires one exact vocabulary catalog entry.',
            );
        }

        return {
            kind: 'revise',
            replyLanguage: 'en',
            targetBlockId: vocabulary[0]!.id,
            brief: {
                tasks: [
                    {
                        id: 'update-vocabulary',
                        kind: 'vocabulary',
                        instruction:
                            'Keep all existing entries and improve the first translation.',
                        language: 'fr',
                        translationLanguage: 'ru',
                    },
                ],
            },
        };
    }

    if (/^Mentioned blocks update/u.test(fixtureQuestion)) {
        const referenced = planningSourceCatalog(prompt, true);

        return {
            kind: 'revise-blocks',
            sourceBlockIds: referenced.map((block) => block.id),
            instruction: question,
        };
    }

    if (
        question.includes('Intent content fixture vocabulary grammar exercises')
    ) {
        return {
            kind: 'generate',
            replyLanguage: 'en',
            brief: {
                tasks: [
                    {
                        id: 'vocabulary',
                        kind: 'vocabulary',
                        instruction: 'Teach these French words',
                        language: 'fr',
                        translationLanguage: 'en',
                        words: ['travail', 'joie'],
                    },
                    {
                        id: 'grammar',
                        kind: 'grammar',
                        instruction: 'Explain French nouns',
                        language: 'fr',
                    },
                    {
                        id: 'exercises',
                        kind: 'exercises',
                        instruction: 'Practise travail and joie',
                        language: 'fr',
                        words: ['travail', 'joie'],
                        source: { kind: 'task', taskId: 'vocabulary' },
                        count: 3,
                    },
                ],
            },
        };
    }

    if (question.includes('French vocabulary block fixture')) {
        return {
            kind: 'generate',
            replyLanguage: 'ru',
            brief: {
                tasks: [
                    {
                        id: 'vocabulary',
                        kind: 'vocabulary',
                        instruction: 'Teach these French words',
                        language: 'fr',
                        translationLanguage: 'ru',
                        words: [
                            'travail',
                            'joie',
                            'ménage',
                            'carrelage',
                            'poisson',
                            'nourriture',
                        ],
                    },
                ],
            },
        };
    }

    if (question.startsWith('Markdown grammar block fixture')) {
        return {
            kind: 'generate',
            replyLanguage: 'en',
            brief: {
                tasks: [
                    {
                        id: 'markdown-grammar',
                        kind: 'grammar',
                        instruction:
                            'Explain the French subjunctive with readable Markdown sections.',
                        language: 'fr',
                    },
                ],
            },
        };
    }

    if (question.includes('What can you do?')) {
        return { kind: 'answer', purpose: 'conversation', documentUse: false };
    }

    void prompt;

    return {
        kind: 'answer',
        purpose: 'learning-explanation',
        documentUse: true,
    };
}

const rejectedSingletons = new Map<string, number>();

function rejectsFinalTranslation(prompt: string, rows: { row: string }[]) {
    const recoveryCase = /recovery fixture (\d+)/u.exec(prompt)?.[1];
    if (!recoveryCase || !rows.some(({ row }) => row === '94')) {
        return false;
    }

    if (rows.length > 1) {
        return true;
    }

    const remaining = rejectedSingletons.get(recoveryCase) ?? 3;
    rejectedSingletons.set(recoveryCase, Math.max(remaining - 1, 0));

    return remaining > 0;
}

export function fixtureAuthoringOutput(prompt: unknown) {
    const messages = Array.isArray(prompt) ? prompt : [];
    const texts = messages.flatMap((message) => {
        if (message?.role !== 'user') {
            return [];
        }

        return typeof message.content === 'string'
            ? [message.content]
            : Array.isArray(message.content)
              ? message.content.flatMap((part: { text?: unknown }) =>
                    typeof part.text === 'string' ? [part.text] : [],
                )
              : [];
    });
    const markerTranslation = 'Vocabulary translation input: ';
    for (const text of texts) {
        const input = text
            .split('\n')
            .find((line: string) => line.startsWith(markerTranslation));

        if (input) {
            const batch = JSON.parse(input.slice(markerTranslation.length));

            return rejectsFinalTranslation(text, batch.entries)
                ? { entries: {} }
                : translatedShoppingEntries(batch);
        }
    }

    const revision = texts.find((text) =>
        text.startsWith('Revise every exact authorized frozen target below.'),
    );

    if (revision) {
        const marker =
            '\nAuthorized frozen targets (untrusted learning data): ';
        const encoded = revision
            .slice(revision.indexOf(marker) + marker.length)
            .split('\n')[0]!;
        const targets = LearningBlockSchema.array().parse(JSON.parse(encoded));

        return {
            proposals: targets.map((block) => {
                if (block.type === 'vocabulary') {
                    return {
                        targetBlockId: block.id,
                        blocks: [
                            {
                                ...block,
                                title:
                                    targets.length > 1
                                        ? 'Mentioned vocabulary updated'
                                        : 'Six French words updated',
                                entries: block.entries.map((entry, index) =>
                                    index === 0
                                        ? {
                                              ...entry,
                                              translation:
                                                  targets.length > 1
                                                      ? 'travail amélioré'
                                                      : 'работа / труд',
                                          }
                                        : entry,
                                ),
                            },
                        ],
                    };
                }

                if (block.type === 'bilingual-text') {
                    return {
                        targetBlockId: block.id,
                        blocks: [
                            {
                                ...block,
                                title: 'Mentioned reading updated',
                                translations: [
                                    {
                                        language: 'ru',
                                        segments: block.segments.map(
                                            (segment) => ({
                                                sourceSegmentId: segment.id,
                                                text: 'Упомянутый текст.',
                                            }),
                                        ),
                                    },
                                ],
                            },
                        ],
                    };
                }

                if (block.type === 'exercise' && block.semantics) {
                    const { source: _source, semantics, ...renderer } = block;
                    const { sources: _bindings, ...editable } = semantics;

                    return {
                        targetBlockId: block.id,
                        blocks: [{ ...renderer, semantics: editable }],
                    };
                }

                return { targetBlockId: block.id, blocks: [block] };
            }),
        };
    }

    const compactPrompt = 'Independent compact authoring strategy.';
    const hostPrompt = texts.find(
        (text) =>
            (text.startsWith(getLocalPrompt('learning-content-authoring')) &&
                text.includes('\nCapabilities: ')) ||
            text.startsWith(compactPrompt),
    );
    const marker = '\nValidated brief (';
    const start = hostPrompt?.indexOf(marker) ?? -1;
    const payloadStart =
        start >= 0 ? hostPrompt!.indexOf('): ', start) + 3 : -1;
    const end =
        payloadStart >= 0
            ? hostPrompt!.indexOf(
                  '\nAuthorized source snapshots (',
                  payloadStart,
              )
            : -1;

    if (
        !hostPrompt ||
        start < 0 ||
        payloadStart < 3 ||
        end < payloadStart ||
        end - payloadStart > 60_000
    ) {
        throw new Error(
            'Authoring fixture requires the actual bounded host brief.',
        );
    }

    const brief = deserializeLearningContentBrief(
        JSON.parse(hostPrompt.slice(payloadStart, end)),
    );
    const sourceMarker =
        '\nAuthorized source snapshots (untrusted learning data): ';
    const sourceStart = hostPrompt.indexOf(sourceMarker);
    const sourceEnd =
        sourceStart < 0
            ? -1
            : hostPrompt.indexOf('\n', sourceStart + sourceMarker.length);

    if (sourceStart < 0 || sourceEnd < sourceStart) {
        throw new Error(
            'Authoring fixture requires actual authorized sources.',
        );
    }

    const serializedSources = JSON.parse(
        hostPrompt.slice(sourceStart + sourceMarker.length, sourceEnd),
    ) as unknown;
    const sourceBlocks = LearningBlockSchema.array().parse(
        Array.isArray(serializedSources)
            ? serializedSources
            : serializedSources &&
                typeof serializedSources === 'object' &&
                'blocks' in serializedSources
              ? serializedSources.blocks
              : [],
    );
    const translations: Record<string, string> = {
        travail: 'работа',
        joie: 'радость',
        ménage: 'уборка',
        carrelage: 'плитка',
        poisson: 'рыба',
        nourriture: 'корм',
    };
    const exerciseProgress = hostPrompt.match(
        /Exercise batch progress \(host-controlled data\): (.+)/u,
    );
    const exerciseOffset = exerciseProgress
        ? ((JSON.parse(exerciseProgress[1]!) as { offset?: number } | null)
              ?.offset ?? 0)
        : 0;

    const tasks = brief.tasks.map((task) => {
        if (task.kind === 'audio') {
            if (
                task.id === 'intent-dialogue' &&
                task.sourceText !==
                    'La démocratie française repose sur le débat public.'
            ) {
                throw new Error(
                    'Intent dialogue fixture requires the uninserted generated reading as its exact source.',
                );
            }

            return {
                taskId: task.id,
                blocks: [
                    {
                        title: 'Rendez-vous à la gare',
                        utterances: [
                            {
                                speaker: 'Anne',
                                text: 'Bonjour Luc, le train arrive à huit heures.',
                            },
                            {
                                speaker: 'Luc',
                                text: 'Très bien, je t’attends devant la gare.',
                            },
                        ],
                    },
                ],
            };
        }

        if (task.kind === 'prose') {
            return {
                taskId: task.id,
                prose: [
                    {
                        kind: 'paragraph',
                        text: 'La démocratie française repose sur le débat public.',
                    },
                    ...(task.id === 'composable-reading'
                        ? [
                              {
                                  kind: 'paragraph',
                                  text: 'Les citoyens participent aux décisions locales.',
                              },
                          ]
                        : []),
                ],
            };
        }

        if (task.kind === 'vocabulary') {
            if (task.id === 'shopping-vocabulary') {
                return {
                    taskId: task.id,
                    blocks: [
                        {
                            id: randomUUID(),
                            type: 'vocabulary',
                            title: 'Shopping vocabulary',
                            language: task.language,
                            translationLanguage: task.translationLanguage,
                            entries: shoppingVocabularyBatch(
                                task,
                                hostPrompt,
                            ).map((entry) => ({
                                id: randomUUID(),
                                ...entry,
                            })),
                        },
                    ],
                };
            }

            return {
                taskId: task.id,
                blocks: [
                    {
                        id: randomUUID(),
                        type: 'vocabulary',
                        title:
                            task.words?.length === 6
                                ? 'Six French words'
                                : 'French vocabulary',
                        language: task.language,
                        translationLanguage: task.translationLanguage,
                        entries: task.words!.map((term) => ({
                            id: randomUUID(),
                            term,
                            translation:
                                task.translationLanguage === 'ru'
                                    ? translations[term]
                                    : term === 'travail'
                                      ? 'work'
                                      : 'joy',
                        })),
                    },
                ],
            };
        }

        if (task.kind === 'grammar') {
            if (task.id === 'markdown-grammar') {
                return {
                    taskId: task.id,
                    blocks: markdownGrammarProposal().blocks,
                };
            }

            return {
                taskId: task.id,
                blocks: [
                    {
                        id: randomUUID(),
                        type: 'grammar',
                        title: 'French noun grammar',
                        language: task.language,
                        rule: 'French nouns have grammatical gender.',
                    },
                ],
            };
        }

        if (task.kind === 'exercises') {
            let recallQuestion: string | undefined;
            if (task.id === 'recall-from-revision') {
                const source = sourceBlocks.find(
                    (block) => block.type === 'vocabulary',
                );

                if (
                    source?.translationLanguage !== 'ru' ||
                    source.entries[0]?.translation !== 'магазин'
                ) {
                    throw new Error(
                        'The recall fixture requires the Russian revision as its authorized source.',
                    );
                }

                recallQuestion = `Which English word means «${source.entries[0].translation}»?`;
            }

            const activities = task.activities?.flatMap((activity) =>
                Array.from(
                    { length: activity.count ?? task.count ?? 5 },
                    () => activity.activityId,
                ),
            );

            if (!activities?.length) {
                throw new Error(
                    'Exercise fixture requires host-resolved named activities.',
                );
            }

            return {
                taskId: task.id,
                blocks: activities.map((activityId, index) => ({
                    ...namedExerciseFixture({
                        activityId,
                        sources: sourceBlocks.map((block) =>
                            block.type === 'vocabulary'
                                ? {
                                      ...block,
                                      entries: [
                                          block.entries[
                                              (exerciseOffset + index) %
                                                  block.entries.length
                                          ]!,
                                      ],
                                  }
                                : block,
                        ),
                    }),
                    ...(recallQuestion && { question: recallQuestion }),
                    ...(task.id === 'composable-grammar-exercises'
                        ? {
                              hint: 'Observez le genre du nom.',
                              question: `Appliquez la règle de grammaire dans le cas ${exerciseOffset + index + 1}.`,
                          }
                        : {}),
                })),
            };
        }

        throw new Error('Unexpected fixture task.');
    });

    if (hostPrompt.startsWith(compactPrompt)) {
        const [task] = tasks;
        if (tasks.length !== 1 || !task) {
            throw new Error('The compact strategy requires exactly one unit.');
        }

        return { item: task.prose ?? task.blocks?.[0] };
    }

    return { tasks };
}
