type Operation = { id: string; dependsOn: readonly string[] };

/** Operation IDs and checkpointed outputs are scoped to one admitted plan. */
export async function executeBlockOperations<O extends Operation, T>(input: {
    operations: readonly O[];
    completed: ReadonlyMap<string, T>;
    signal: AbortSignal;
    execute: (operation: O, outputs: ReadonlyMap<string, T>) => Promise<T>;
    /** Only item-local failures may allow a sibling to dispatch. */
    canContinueAfter: (error: unknown) => boolean;
}) {
    const seen = new Set<string>();
    for (const operation of input.operations) {
        if (
            !operation.id ||
            seen.has(operation.id) ||
            operation.dependsOn.some((id) => !seen.has(id))
        ) {
            throw new Error(
                'Block operations require unique IDs and earlier dependencies.',
            );
        }

        seen.add(operation.id);
    }

    const completed = new Map(input.completed);
    for (const id of completed.keys()) {
        if (!seen.has(id)) {
            throw new Error(
                'Checkpoint does not belong to this operation plan.',
            );
        }
    }

    for (const operation of input.operations) {
        if (
            completed.has(operation.id) &&
            !operation.dependsOn.every((id) => completed.has(id))
        ) {
            throw new Error('A checkpoint is missing its prerequisite.');
        }
    }

    const failed: string[] = [];
    const skipped: string[] = [];
    for (const operation of input.operations) {
        input.signal.throwIfAborted();
        if (completed.has(operation.id)) {
            continue;
        }

        if (!operation.dependsOn.every((id) => completed.has(id))) {
            skipped.push(operation.id);
            continue;
        }

        try {
            // Callback returns only after its result is durably published/checkpointed.
            completed.set(
                operation.id,
                await input.execute(operation, completed),
            );
        } catch (error) {
            input.signal.throwIfAborted();
            if (!input.canContinueAfter(error)) {
                throw error;
            }

            failed.push(operation.id);
        }
    }

    return { completed, failed, skipped };
}
