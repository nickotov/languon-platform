import { randomUUID } from 'node:crypto';
import {
    LearningBlockIdSchema,
    VocabularyLearningBlockSchema,
} from '@languon/contracts';
import { z } from 'zod';

// A new vocabulary list has no external identity references until it checkpoints.
const providerId = z.string().max(80).optional();
const generatedEntry =
    VocabularyLearningBlockSchema.shape.entries.element.extend({
        id: providerId,
    });

export const generatedVocabularySchema = VocabularyLearningBlockSchema.extend({
    id: providerId,
    entries: z.array(generatedEntry).min(1).max(200),
});

function assignedId(id: string | undefined) {
    return LearningBlockIdSchema.safeParse(id).data ?? randomUUID();
}

export function compileGeneratedVocabulary(value: unknown) {
    const block = generatedVocabularySchema.parse(value);

    return {
        ...block,
        id: assignedId(block.id),
        entries: block.entries.map((entry) => ({
            ...entry,
            id: assignedId(entry.id),
        })),
    };
}
