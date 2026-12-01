import { isDeepStrictEqual } from 'node:util';
import { learningContentProseText } from './learning-content-prose';
import {
    LearningContentProposalInputSchema,
    LearningBlockSchema,
    GeneratedProseBodySchema,
    type KnowledgeBody,
    type LearningBlock,
    type LearningContentProposalInput,
} from '@languon/contracts';
import type {
    LearningContentBrief,
    LearningContentTask,
} from './learning-content-contract';
import { learningContentCapability } from './learning-content-registry';

function validateTask(task: LearningContentTask, blocks: LearningBlock[]) {
    if (
        blocks.some(
            (block) => 'language' in block && block.language !== task.language,
        )
    ) {
        throw new Error('Generated language does not match the brief.');
    }

    learningContentCapability(task.kind).validate(task, blocks);
}

function validateReferences(
    blocks: LearningBlock[],
    authorizedSources: readonly LearningBlock[],
    reservedIdentities: readonly LearningBlock[],
    revisedIds: ReadonlySet<string>,
) {
    const sources = new Map(
        [...authorizedSources, ...blocks].map((block) => [block.id, block]),
    );
    const ids = new Set<string>();
    const visit = (value: unknown): void => {
        if (!value || typeof value !== 'object') {
            return;
        }

        if (
            !Array.isArray(value) &&
            'id' in value &&
            typeof value.id === 'string'
        ) {
            if (ids.has(value.id)) {
                throw new Error('Generated identities must be unique.');
            }

            ids.add(value.id);
        }

        Object.entries(value).forEach(([key, child]) => {
            if (key !== 'group' && key !== 'semantics') {
                visit(child);
            }
        });
    };

    visit(blocks);

    const groups = new Map<string, string>();
    for (const block of blocks) {
        if (block.type !== 'exercise' || !block.group) {
            continue;
        }

        const content = JSON.stringify(block.group);
        if (
            ids.has(block.group.id) ||
            (groups.has(block.group.id) &&
                groups.get(block.group.id) !== content)
        ) {
            throw new Error(
                'Exercise groups require distinct, consistent identities.',
            );
        }

        groups.set(block.group.id, content);
    }

    const sourceIds = new Set<string>();
    const collectSourceIds = (value: unknown): void => {
        if (!value || typeof value !== 'object') {
            return;
        }

        if ('id' in value && typeof value.id === 'string') {
            sourceIds.add(value.id);
        }

        Object.values(value).forEach(collectSourceIds);
    };

    collectSourceIds(authorizedSources);
    collectSourceIds(reservedIdentities);

    if (
        [...ids, ...groups.keys()].some(
            (id) => sourceIds.has(id) && !revisedIds.has(id),
        )
    ) {
        throw new Error(
            'New content must not replace authorized source identities.',
        );
    }

    for (const block of blocks) {
        if (block.type !== 'exercise') {
            continue;
        }

        if (
            block.group?.parentBlockId &&
            !['audio', 'video'].includes(
                sources.get(block.group.parentBlockId)?.type ?? '',
            )
        ) {
            throw new Error(
                'Exercise parent does not identify available content.',
            );
        }

        if (!block.source) {
            continue;
        }

        const source = sources.get(block.source.blockId);
        const segments =
            source?.type === 'bilingual-text'
                ? source.segments
                : source && (source.type === 'audio' || source.type === 'video')
                  ? source.transcript?.segments
                  : undefined;

        if (
            !segments ||
            block.source.segmentIds.some(
                (id) => !segments.some((segment) => segment.id === id),
            )
        ) {
            throw new Error(
                'Exercise references must identify authorized source passages.',
            );
        }
    }
}

/** Validate resumed artifacts against the frozen target before accepting any shared identity. */
function preservedTranslationIds(
    source: LearningBlock | undefined,
    candidate: LearningBlock | undefined,
) {
    if (source?.type !== 'vocabulary' || candidate?.type !== 'vocabulary') {
        throw new Error(
            'Vocabulary translation requires a pinned vocabulary source.',
        );
    }

    const { entries, translationLanguage: _oldLanguage, ...original } = source;
    const {
        entries: revised,
        translationLanguage: _newLanguage,
        ...metadata
    } = candidate;
    const offset = entries.findIndex((entry) => entry.id === revised[0]?.id);
    if (offset < 0 || !isDeepStrictEqual(metadata, original)) {
        throw new Error(
            'Vocabulary translation changed the source identity or metadata.',
        );
    }

    for (const [index, entry] of revised.entries()) {
        const previous = entries[offset + index];
        if (
            !previous ||
            !isDeepStrictEqual(entry, {
                ...previous,
                translation: entry.translation,
                ...(previous.exampleTranslation !== undefined
                    ? { exampleTranslation: entry.exampleTranslation }
                    : {}),
            }) ||
            (entry.exampleTranslation === undefined) !==
                (previous.exampleTranslation === undefined)
        ) {
            throw new Error(
                'Vocabulary translation changed the source entries or order.',
            );
        }
    }

    return [source.id, ...revised.map((entry) => entry.id)];
}

/** Provider task identities are matched to the brief; provider ordering cannot reorder the proposal. */
export function validateLearningContent(
    brief: LearningContentBrief,
    tasks: {
        taskId: string;
        blocks: LearningBlock[];
        prose?: KnowledgeBody | undefined;
    }[],
    authorizedSources: readonly LearningBlock[] = [],
    reservedIdentities: readonly LearningBlock[] = [],
    taskSources?:
        ReadonlyMap<string, { blocks: readonly LearningBlock[] }> | undefined,
): LearningContentProposalInput {
    if (
        tasks.length !== brief.tasks.length ||
        new Set(tasks.map((task) => task.taskId)).size !== tasks.length
    ) {
        throw new Error('All requested tasks must appear exactly once.');
    }

    const ordered = brief.outputOrder ?? brief.tasks.map((task) => task.id);
    if (
        new Set(ordered).size !== brief.tasks.length ||
        ordered.some((id) => !brief.tasks.some((task) => task.id === id))
    ) {
        throw new Error('Output order must include every task exactly once.');
    }

    const blocks: LearningBlock[] = [];
    const revisedIds = new Set<string>();
    const content = ordered.flatMap(
        (taskId): KnowledgeBody['document']['content'] => {
            const task = brief.tasks.find((item) => item.id === taskId)!;
            const result = tasks.find(
                (candidate) => candidate.taskId === task.id,
            );

            if (!result) {
                throw new Error('A requested task is missing.');
            }

            if (task.kind === 'prose') {
                if (result.blocks.length) {
                    throw new Error('Prose must not include custom blocks.');
                }

                const prose = GeneratedProseBodySchema.parse(result.prose);
                if (!learningContentProseText(prose).trim()) {
                    throw new Error('Generated prose is empty.');
                }

                return prose.document.content;
            }

            if (result.prose) {
                throw new Error('Custom block tasks must not contain prose.');
            }

            const parsed = result.blocks.map((block) =>
                LearningBlockSchema.parse(block),
            );

            validateTask(task, parsed);
            if (task.vocabularyEdit) {
                const sources = taskSources?.get(task.id)?.blocks;
                if (sources?.length !== 1) {
                    throw new Error(
                        'A vocabulary translation must identify one frozen target.',
                    );
                }

                for (const id of preservedTranslationIds(
                    sources[0],
                    parsed[0],
                )) {
                    revisedIds.add(id);
                }
            }

            blocks.push(...parsed);

            return parsed.map((block) => ({
                type: 'learningBlock' as const,
                attrs: { block },
            }));
        },
    );

    validateReferences(
        blocks,
        authorizedSources,
        reservedIdentities,
        revisedIds,
    );

    return LearningContentProposalInputSchema.parse({
        body: { schemaVersion: 2, document: { type: 'doc', content } },
    });
}
