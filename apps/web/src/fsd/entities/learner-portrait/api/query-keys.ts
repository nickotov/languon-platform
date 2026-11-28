export const learnerPortraitKeys = {
    interviewStatus: (actorId: string) =>
        ['learner-portrait-interview-status', actorId] as const,
    reviewInterview: (
        actorId: null | string,
        interviewId: string | undefined,
    ) => ['portrait-review-interview', actorId, interviewId] as const,
};
