import { createHash, randomUUID } from 'node:crypto';
import {
    LearningBlockIdSchema,
    LearningBlockSchema,
    type LearningBlock,
} from '@languon/contracts';

function historicalExerciseSource(value: Record<string, unknown>): boolean {
    const origin = value.origin;

    return (
        value.kind === 'text-selection' ||
        ((value.kind === 'vocabulary' ||
            value.kind === 'grammar' ||
            value.kind === 'audio' ||
            value.kind === 'text') &&
            typeof origin === 'object' &&
            origin !== null &&
            ['proposal', 'captured-block'].includes(
                String((origin as Record<string, unknown>).kind),
            ))
    );
}

/** JSONB key order is not stable; compare content using canonical object keys. */
function canonical(value: unknown): unknown {
    if (Array.isArray(value)) {
        return value.map(canonical);
    }

    if (!value || typeof value !== 'object') {
        return value;
    }

    return Object.fromEntries(
        Object.entries(value)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([key, child]) => [key, canonical(child)]),
    );
}

export function blockContentHash(block: LearningBlock): string {
    return createHash('sha256')
        .update(JSON.stringify(canonical(block)))
        .digest('hex');
}

export function findProposalBlock(
    node: unknown,
    id: string,
): LearningBlock | undefined {
    if (!node || typeof node !== 'object') {
        return;
    }

    const item = node as {
        type?: string;
        attrs?: { block?: LearningBlock };
        content?: unknown[];
    };

    if (item.type === 'learningBlock' && item.attrs?.block?.id === id) {
        return item.attrs.block;
    }

    for (const child of item.content ?? []) {
        const found = findProposalBlock(child, id);
        if (found) {
            return found;
        }
    }
}

export function replaceProposalBlock(
    node: unknown,
    id: string,
    block: LearningBlock,
): unknown {
    if (!node || typeof node !== 'object') {
        return node;
    }

    const item = node as {
        type?: string;
        attrs?: { block?: LearningBlock };
        content?: unknown[];
    };

    if (item.type === 'learningBlock' && item.attrs?.block?.id === id) {
        return { ...item, attrs: { ...item.attrs, block } };
    }

    if (!item.content) {
        return node;
    }

    return {
        ...item,
        content: item.content.map((child) =>
            replaceProposalBlock(child, id, block),
        ),
    };
}

const identityFields = [
    'id',
    'blockId',
    'sourceSegmentId',
    'segmentIds',
    'correctChoiceId',
    'parentBlockId',
    'choiceId',
    'gapId',
    'entryId',
    'segmentId',
];

export function copiedProposalIdentity(scope: string, id: string) {
    const hex = createHash('sha256')
        .update(scope + '/' + id)
        .digest('hex');

    return [
        hex.slice(0, 8),
        hex.slice(8, 12),
        '8' + hex.slice(13, 16),
        'a' + hex.slice(17, 20),
        hex.slice(20, 32),
    ].join('-');
}

/** Copies have new identities, including groups, while linked references stay aligned. */
export function freshProposalBlocks(
    blocks: LearningBlock[],
    ids = new Map<string, string>(),
    createId: (id: string) => string = () => randomUUID(),
): LearningBlock[] {
    const find = (value: unknown): void => {
        if (Array.isArray(value)) {
            value.forEach(find);

            return;
        }

        if (!value || typeof value !== 'object') {
            return;
        }

        const object = value as Record<string, unknown>;
        if (historicalExerciseSource(object)) {
            return;
        }

        if (
            typeof object.id === 'string' &&
            LearningBlockIdSchema.safeParse(object.id).success &&
            !ids.has(object.id)
        ) {
            ids.set(object.id, createId(object.id));
        }

        Object.values(object).forEach(find);
    };

    find(blocks);
    const remap = (value: unknown, key?: string): unknown => {
        if (Array.isArray(value)) {
            return value.map((child) => remap(child, key));
        }

        if (typeof value === 'string' && key && identityFields.includes(key)) {
            return ids.get(value) ?? value;
        }

        if (!value || typeof value !== 'object') {
            return value;
        }

        // Historical origins are immutable provenance, even if their UUIDs
        // happen to match structural identities being inserted in this batch.
        if (historicalExerciseSource(value as Record<string, unknown>)) {
            return value;
        }

        return Object.fromEntries(
            Object.entries(value).map(([name, child]) => [
                name,
                remap(child, name),
            ]),
        );
    };

    return LearningBlockSchema.array().max(75).parse(remap(blocks));
}
