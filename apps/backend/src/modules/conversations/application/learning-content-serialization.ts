interface SourceTextTask {
    sourceText?: string | undefined;
}

/** One exact passage is sent once even when several generated components use it. */
export function serializeLearningContentBrief(
    brief: {
        tasks: readonly SourceTextTask[];
        outputOrder?: readonly string[] | undefined;
    },
    externalSources?: Partial<
        Record<'editor' | 'selection', string | undefined>
    >,
): string {
    const sourceIds = new Map<string, string>();
    const sources: (
        | { id: string; text: string }
        | { id: string; source: { kind: 'editor' | 'selection' } }
    )[] = [];
    const tasks = brief.tasks.map(({ sourceText, ...task }) => {
        if (sourceText === undefined) {
            return task;
        }

        let id = sourceIds.get(sourceText);
        if (!id) {
            id = `source-${sources.length + 1}`;
            sourceIds.set(sourceText, id);
            const external = (['editor', 'selection'] as const).find(
                (kind) => externalSources?.[kind] === sourceText,
            );

            sources.push(
                external
                    ? { id, source: { kind: external } }
                    : { id, text: sourceText },
            );
        }

        return { ...task, sourceTextRef: id };
    });

    return JSON.stringify({
        tasks,
        sources,
        ...(brief.outputOrder ? { outputOrder: brief.outputOrder } : {}),
    });
}
