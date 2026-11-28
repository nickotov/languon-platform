export const aiActionKeys = {
    balance: (actorId: null | string) =>
        ['learner-credit-balance', actorId] as const,
};
