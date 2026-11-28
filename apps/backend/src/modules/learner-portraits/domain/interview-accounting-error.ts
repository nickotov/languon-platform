export class InterviewAccountingError extends Error {
    constructor(
        public readonly code: string,
        message: string,
    ) {
        super(message);
        this.name = 'InterviewAccountingError';
    }
}
