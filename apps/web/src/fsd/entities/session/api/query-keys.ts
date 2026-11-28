export const sessionKeys = {
    passkeys: (actorId: string | undefined) =>
        ['auth', 'passkeys', actorId] as const,
};
