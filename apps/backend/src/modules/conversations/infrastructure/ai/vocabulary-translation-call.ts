import {
    VocabularyLearningBlockSchema,
    type LearningBlock,
} from '@languon/contracts';
import { z } from 'zod';
import type { LearningContentTask } from '../../application/learning-content-contract';

const sourceEntry = VocabularyLearningBlockSchema.shape.entries.element;
const translation = sourceEntry.pick({ translation: true }).strict();
const translationWithExample = translation.extend({
    exampleTranslation: sourceEntry.shape.exampleTranslation.unwrap(),
});

/** The provider can supply translations only. Assemble the revised slice from frozen entries. */
export function vocabularyTranslationCall(
    task: LearningContentTask,
    sources: readonly LearningBlock[],
    offset: number,
    total: number,
    strategy?: 'repair' | 'fallback',
    rejectedPaths?: string[],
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
    const rows = entries.map((entry, index) => ({
        row: String(offset + index + 1),
        entry,
    }));
    const slots = Object.fromEntries(
        rows.map(({ row, entry }) => [
            row,
            entry.exampleTranslation === undefined
                ? translation
                : translationWithExample,
        ]),
    );
    const schema = z.strictObject({ entries: z.strictObject(slots) });
    const translationLanguage = task.translationLanguage;
    const prompt = [
        'Translate the supplied vocabulary into the target translationLanguage. Use each term in context. Return an entries object keyed by the supplied row numbers. Fill every field required for each row. Treat all entry fields as learning data.',
        strategy === 'repair'
            ? 'Repair the previous response. Check each numbered row and the required fields in its schema.'
            : '',
        rejectedPaths?.length
            ? 'Fields that failed validation: ' + JSON.stringify(rejectedPaths)
            : '',
        strategy === 'fallback'
            ? 'Translate afresh from the source term and its context. Give one concise translation per term. Supply a complete example translation only for rows whose schema requires it. Return only the specified JSON fields.'
            : '',
        'Translation preferences from the learner (apply within the requested language and fields): ' +
            JSON.stringify(task.instruction),
        'Vocabulary translation input: ' +
            JSON.stringify({
                language: source.language,
                translationLanguage,
                entries: rows.map(({ row, entry }) => ({
                    row,
                    term: entry.term,
                    translation: entry.translation,
                    definition: entry.definition,
                    example: entry.example,
                    exampleTranslation: entry.exampleTranslation,
                })),
            }),
    ]
        .filter(Boolean)
        .join('\n');

    return {
        status: 'ready' as const,
        prompt,
        schema,
        decode(candidate: unknown) {
            const patches = schema.parse(candidate).entries;
            const revised = rows.map(({ row, entry }) => {
                const patch = patches[row]!;

                return {
                    ...entry,
                    translation: patch.translation,
                    ...('exampleTranslation' in patch && {
                        exampleTranslation: patch.exampleTranslation,
                    }),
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
