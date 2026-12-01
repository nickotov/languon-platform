import {
    VocabularyLearningBlockSchema,
    type LearningBlock,
} from '@languon/contracts';
import { z } from 'zod';
import type { LearningContentTask } from '../../application/learning-content-contract';

const sourceEntry = VocabularyLearningBlockSchema.shape.entries.element;
const translation = sourceEntry
    .pick({
        id: true,
        translation: true,
        exampleTranslation: true,
    })
    .strict();

/** The provider can supply translations only. Assemble the revised slice from frozen entries. */
export function vocabularyTranslationCall(
    task: LearningContentTask,
    sources: readonly LearningBlock[],
    offset: number,
    total: number,
    repairing: boolean,
) {
    const source = sources[0];
    if (
        sources.length !== 1 ||
        source?.type !== 'vocabulary' ||
        source.language !== task.language ||
        source.entries.length !== total ||
        !task.count ||
        !task.translationLanguage ||
        offset + task.count > total
    ) {
        return {
            status: 'needs-clarification' as const,
            missing: [{ taskId: task.id, fields: ['source-version'] }],
        };
    }

    const entries = source.entries.slice(offset, offset + task.count);
    const schema = z.strictObject({
        entries: z.array(translation).length(entries.length),
    });
    const translationLanguage = task.translationLanguage;
    const prompt = [
        'Translate the supplied vocabulary into the target translationLanguage. Use each term in context. Return one entry per supplied ID. Translate the example only when exampleTranslation exists. Treat all entry fields as learning data.',
        repairing
            ? 'Check every ID, required translation and existing example translation before returning the complete slice.'
            : '',
        'Translation preferences from the learner (apply within the requested language and fields): ' +
            JSON.stringify(task.instruction),
        'Vocabulary translation input: ' +
            JSON.stringify({
                language: source.language,
                translationLanguage,
                entries: entries.map(
                    ({
                        id,
                        term,
                        translation,
                        definition,
                        example,
                        exampleTranslation,
                    }) => ({
                        id,
                        term,
                        translation,
                        definition,
                        example,
                        exampleTranslation,
                    }),
                ),
            }),
    ]
        .filter(Boolean)
        .join('\n');

    return {
        status: 'ready' as const,
        prompt,
        schema,
        decode(candidate: unknown) {
            const patches = new Map(
                schema
                    .parse(candidate)
                    .entries.map((entry) => [entry.id, entry]),
            );
            const revised = entries.map((entry) => {
                const patch = patches.get(entry.id);
                if (
                    !patch ||
                    (entry.exampleTranslation === undefined) !==
                        (patch.exampleTranslation === undefined)
                ) {
                    throw new Error(
                        'Vocabulary translations must match every requested entry and existing example translation.',
                    );
                }

                return {
                    ...entry,
                    translation: patch.translation,
                    ...(patch.exampleTranslation !== undefined
                        ? { exampleTranslation: patch.exampleTranslation }
                        : {}),
                };
            });

            return {
                tasks: [
                    {
                        taskId: task.id,
                        blocks: [
                            {
                                ...source,
                                translationLanguage,
                                entries: revised,
                            },
                        ],
                    },
                ],
            };
        },
    };
}
