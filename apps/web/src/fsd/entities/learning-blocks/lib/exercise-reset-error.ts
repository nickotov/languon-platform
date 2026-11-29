export type ExerciseResetFailure = 'busy' | 'stale' | 'failed';

export class ExerciseResetError extends Error {
    constructor(readonly reason: ExerciseResetFailure) {
        super(reason);
    }
}
