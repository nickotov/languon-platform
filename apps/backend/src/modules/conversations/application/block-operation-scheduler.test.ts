import { describe, expect, it, vi } from 'vitest';
import { executeBlockOperations } from './block-operation-scheduler';

const operations = [
    { id: 'translation', dependsOn: [] },
    { id: 'grammar', dependsOn: [] },
    { id: 'quiz', dependsOn: ['translation'] },
];
const options = {
    operations,
    signal: new AbortController().signal,
    completed: new Map<string, string>(),
    canContinueAfter: (error: unknown) => error instanceof RangeError,
};

describe('block operation dependencies', () => {
    it('retains the independent grammar change and resumes a quiz from the exact revised result', async () => {
        const first = await executeBlockOperations({
            ...options,
            execute: async (operation) => {
                if (operation.id === 'translation') {
                    throw new RangeError();
                }

                return operation.id;
            },
        });

        expect(first.failed).toEqual(['translation']);
        expect(first.skipped).toEqual(['quiz']);
        const execute = vi.fn(
            async (
                operation: (typeof operations)[number],
                outputs: ReadonlyMap<string, string>,
            ) =>
                operation.id === 'quiz'
                    ? 'quiz from ' + outputs.get('translation')
                    : 'russian version',
        );
        const next = await executeBlockOperations({
            ...options,
            completed: first.completed,
            execute,
        });

        expect(execute.mock.calls.map(([op]) => op.id)).toEqual([
            'translation',
            'quiz',
        ]);

        expect(next.completed.get('quiz')).toBe('quiz from russian version');
    });

    it('rejects an inconsistent resume checkpoint before unrelated work can spend credits', async () => {
        const execute = vi.fn(async () => 'unreachable');
        await expect(
            executeBlockOperations({
                ...options,
                completed: new Map([['quiz', 'stale']]),
                execute,
            }),
        ).rejects.toThrow('missing its prerequisite');

        expect(execute).not.toHaveBeenCalled();
    });

    it('propagates Stop between operations', async () => {
        const controller = new AbortController();
        const execute = vi.fn(async () => {
            controller.abort(new Error('Stopped by learner'));

            return 'completed translation';
        });

        await expect(
            executeBlockOperations({
                ...options,
                signal: controller.signal,
                execute,
            }),
        ).rejects.toThrow('Stopped by learner');

        expect(execute).toHaveBeenCalledTimes(1);
    });

    it('rejects invalid dependencies before dispatch and propagates admission failures', async () => {
        const execute = vi.fn(async () => {
            throw new Error('funding unavailable');
        });

        await expect(
            executeBlockOperations({
                ...options,
                operations: [operations[2]!],
                execute,
            }),
        ).rejects.toThrow('earlier dependencies');

        expect(execute).not.toHaveBeenCalled();
        await expect(
            executeBlockOperations({ ...options, execute }),
        ).rejects.toThrow('funding unavailable');

        expect(execute).toHaveBeenCalledTimes(1);
    });
});
